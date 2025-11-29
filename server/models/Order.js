import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  items: [{
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true
    },
    title: {
      type: String,
      required: true
    },
    price: {
      type: Number,
      required: true
    },
    discountPrice: {
      type: Number
    },
    quantity: {
      type: Number,
      required: true,
      min: 1
    },
    image: {
      type: String,
      required: true
    }
  }],
  shippingInfo: {
    firstName: {
      type: String,
      required: true
    },
    lastName: {
      type: String,
      required: true
    },
    email: {
      type: String,
      required: true
    },
    phone: {
      type: String,
      required: true
    },
    address: {
      street: {
        type: String,
        required: true
      },
      city: {
        type: String,
        required: true
      },
      state: {
        type: String,
        required: true
      },
      postalCode: {
        type: String,
        required: true
      },
      country: {
        type: String,
        required: true,
        default: 'US'
      }
    }
  },
  paymentInfo: {
    paymentMethod: {
      type: String,
      required: true,
      enum: ['stripe', 'razorpay', 'paypal', 'cod']
    },
    paymentId: {
      type: String
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    paidAt: {
      type: Date
    }
  },
  pricing: {
    subtotal: {
      type: Number,
      required: true
    },
    tax: {
      type: Number,
      default: 0
    },
    shipping: {
      type: Number,
      default: 0
    },
    discount: {
      type: Number,
      default: 0
    },
    total: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'returned'],
    default: 'pending'
  },
  trackingInfo: {
    trackingNumber: String,
    carrier: String,
    trackingUrl: String
  },
  notes: {
    customerNotes: String,
    adminNotes: String
  },
  statusHistory: [{
    status: {
      type: String,
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    note: String
  }],
  orderNumber: {
    type: String,
    unique: true
  }
}, {
  timestamps: true
})

// Generate order number before saving
orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await this.constructor.countDocuments()
    this.orderNumber = `ORD${Date.now()}${(count + 1).toString().padStart(4, '0')}`
  }
  
  // Add status to history
  if (this.isModified('status') && !this.isNew) {
    this.statusHistory.push({
      status: this.status,
      timestamp: new Date(),
      note: `Status changed to ${this.status}`
    })
  }
  
  next()
})

// Virtual for formatted order number
orderSchema.virtual('formattedOrderNumber').get(function() {
  return this.orderNumber || 'N/A'
})

// Virtual for total items count
orderSchema.virtual('totalItems').get(function() {
  return this.items.reduce((total, item) => total + item.quantity, 0)
})

// Methods
orderSchema.methods.updateStatus = function(newStatus, note = '') {
  this.status = newStatus
  this.statusHistory.push({
    status: newStatus,
    timestamp: new Date(),
    note
  })
  
  // Update payment status if order is delivered
  if (newStatus === 'delivered' && this.paymentInfo.paymentStatus === 'pending') {
    this.paymentInfo.paymentStatus = 'completed'
    this.paymentInfo.paidAt = new Date()
  }
  
  return this.save()
}

orderSchema.methods.calculateTotals = function() {
  const subtotal = this.items.reduce((sum, item) => {
    const price = item.discountPrice || item.price
    return sum + (price * item.quantity)
  }, 0)
  
  this.pricing.subtotal = subtotal
  this.pricing.tax = subtotal * 0.08 // 8% tax
  this.pricing.shipping = subtotal > 50 ? 0 : 9.99 // Free shipping over $50
  this.pricing.total = subtotal + this.pricing.tax + this.pricing.shipping - this.pricing.discount
  
  return this.pricing
}

// Static methods
orderSchema.statics.getOrdersByStatus = function(status) {
  return this.find({ status }).populate('user', 'name email').sort({ createdAt: -1 })
}

orderSchema.statics.getRecentOrders = function(limit = 10) {
  return this.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(limit)
}

export default mongoose.model('Order', orderSchema)
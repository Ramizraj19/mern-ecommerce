import mongoose from 'mongoose'

const couponSchema = mongoose.Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true
    },
    type: {
      type: String,
      required: true,
      enum: ['percentage', 'fixed', 'free_shipping'],
      default: 'percentage'
    },
    value: {
      type: Number,
      required: function() {
        return this.type !== 'free_shipping'
      },
      min: 0
    },
    minimumAmount: {
      type: Number,
      default: 0,
      min: 0
    },
    maximumDiscount: {
      type: Number,
      min: 0
    },
    description: {
      type: String,
      required: true,
      trim: true
    },
    expiresAt: {
      type: Date,
      required: true
    },
    usageLimit: {
      type: Number,
      min: 1
    },
    usageCount: {
      type: Number,
      default: 0,
      min: 0
    },
    isActive: {
      type: Boolean,
      default: true
    },
    applicableProducts: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product'
    }],
    applicableCategories: [{
      type: String
    }],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    }
  },
  {
    timestamps: true,
  }
)

// Index for efficient querying
couponSchema.index({ code: 1 })
couponSchema.index({ expiresAt: 1 })
couponSchema.index({ isActive: 1 })

// Methods
couponSchema.methods.isValid = function() {
  if (!this.isActive) return false
  if (new Date() > this.expiresAt) return false
  if (this.usageLimit && this.usageCount >= this.usageLimit) return false
  return true
}

couponSchema.methods.canUse = function(orderAmount, productIds = [], categories = []) {
  if (!this.isValid()) return false
  
  // Check minimum amount
  if (orderAmount < this.minimumAmount) return false
  
  // Check product applicability
  if (this.applicableProducts.length > 0) {
    const hasApplicableProduct = productIds.some(id => 
      this.applicableProducts.includes(id)
    )
    if (!hasApplicableProduct) return false
  }
  
  // Check category applicability
  if (this.applicableCategories.length > 0) {
    const hasApplicableCategory = categories.some(category => 
      this.applicableCategories.includes(category)
    )
    if (!hasApplicableCategory) return false
  }
  
  return true
}

couponSchema.methods.calculateDiscount = function(orderAmount) {
  if (!this.isValid()) return 0
  
  let discount = 0
  
  switch (this.type) {
    case 'percentage':
      discount = (orderAmount * this.value) / 100
      if (this.maximumDiscount) {
        discount = Math.min(discount, this.maximumDiscount)
      }
      break
    case 'fixed':
      discount = Math.min(this.value, orderAmount)
      break
    case 'free_shipping':
      // This would be handled separately in shipping calculation
      discount = 0
      break
    default:
      discount = 0
  }
  
  return Math.round(discount * 100) / 100 // Round to 2 decimal places
}

export default mongoose.model('Coupon', couponSchema)
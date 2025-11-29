import asyncHandler from '../middleware/asyncHandler.js'
import Order from '../models/Order.js'
import Product from '../models/Product.js'
import User from '../models/User.js'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// Create new order
export const createOrder = asyncHandler(async (req, res) => {
  const {
    items,
    shippingInfo,
    paymentMethod,
    couponCode
  } = req.body

  if (!items || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No items in the order'
    })
  }

  if (!shippingInfo || !paymentMethod) {
    return res.status(400).json({
      success: false,
      message: 'Shipping information and payment method are required'
    })
  }

  // Validate and prepare order items
  const orderItems = []
  let subtotal = 0

  for (const item of items) {
    const product = await Product.findById(item.productId)
    
    if (!product || !product.isActive) {
      return res.status(400).json({
        success: false,
        message: `Product ${item.productId} is not available`
      })
    }

    if (product.stock < item.quantity) {
      return res.status(400).json({
        success: false,
        message: `Insufficient stock for ${product.title}. Only ${product.stock} available.`
      })
    }

    const effectivePrice = product.discountPrice || product.price
    const itemTotal = effectivePrice * item.quantity

    orderItems.push({
      product: product._id,
      title: product.title,
      price: product.price,
      discountPrice: product.discountPrice,
      quantity: item.quantity,
      image: product.images[0]?.url || ''
    })

    subtotal += itemTotal
  }

  // Calculate pricing
  const tax = subtotal * 0.08 // 8% tax
  const shipping = subtotal > 50 ? 0 : 9.99 // Free shipping over $50
  let discount = 0

  // Apply coupon if provided
  if (couponCode) {
    const validCoupons = {
      'SAVE10': { discount: 10, type: 'percentage' },
      'WELCOME20': { discount: 20, type: 'percentage' },
      'FLAT50': { discount: 50, type: 'fixed' }
    }

    if (validCoupons[couponCode.toUpperCase()]) {
      const coupon = validCoupons[couponCode.toUpperCase()]
      if (coupon.type === 'percentage') {
        discount = (subtotal * coupon.discount) / 100
      } else {
        discount = Math.min(coupon.discount, subtotal)
      }
    }
  }

  const total = subtotal + tax + shipping - discount

  // Create order
  const order = new Order({
    user: req.user._id,
    items: orderItems,
    shippingInfo,
    paymentInfo: {
      paymentMethod,
      paymentStatus: paymentMethod === 'cod' ? 'pending' : 'pending'
    },
    pricing: {
      subtotal,
      tax,
      shipping,
      discount,
      total
    }
  })

  // Calculate totals using model method
  order.calculateTotals()
  await order.save()

  // Update product stock
  for (const item of items) {
    await Product.findByIdAndUpdate(
      item.productId,
      { $inc: { stock: -item.quantity } },
      { new: true }
    )
  }

  // Clear cart session
  if (req.session.cart) {
    req.session.cart = []
  }

  // Populate order for response
  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email')
    .populate('items.product', 'title images')

  res.status(201).json({
    success: true,
    message: 'Order created successfully',
    order: populatedOrder
  })
})

// Get user orders
export const getUserOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  const status = req.query.status
  const skip = (page - 1) * limit

  const filter = { user: req.user._id }
  if (status && status !== 'all') {
    filter.status = status
  }

  const orders = await Order.find(filter)
    .populate('items.product', 'title images slug')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)

  const totalOrders = await Order.countDocuments(filter)
  const totalPages = Math.ceil(totalOrders / limit)

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      currentPage: page,
      totalPages,
      totalOrders,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  })
})

// Get single order
export const getOrderById = asyncHandler(async (req, res) => {
  const { id } = req.params
  
  const order = await Order.findById(id)
    .populate('user', 'name email phone')
    .populate('items.product', 'title images slug')

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    })
  }

  // Check if user owns the order or is admin
  if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to access this order'
    })
  }

  res.status(200).json({
    success: true,
    order
  })
})

// Cancel order
export const cancelOrder = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { reason } = req.body
  
  const order = await Order.findById(id)

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    })
  }

  // Check if user owns the order
  if (order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to cancel this order'
    })
  }

  // Check if order can be cancelled
  if (['shipped', 'delivered', 'cancelled'].includes(order.status)) {
    return res.status(400).json({
      success: false,
      message: `Cannot cancel order with status: ${order.status}`
    })
  }

  // Update order status
  await order.updateStatus('cancelled', reason || 'Cancelled by customer')

  // Restore product stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } },
      { new: true }
    )
  }

  res.status(200).json({
    success: true,
    message: 'Order cancelled successfully',
    order
  })
})

// Create payment intent (Stripe)
export const createPaymentIntent = asyncHandler(async (req, res) => {
  const { orderId } = req.body

  const order = await Order.findById(orderId)

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    })
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized'
    })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(order.pricing.total * 100), // Amount in cents
      currency: 'usd',
      metadata: {
        orderId: order._id.toString(),
        orderNumber: order.orderNumber
      }
    })

    // Update order with payment ID
    order.paymentInfo.paymentId = paymentIntent.id
    await order.save()

    res.status(200).json({
      success: true,
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    })
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to create payment intent',
      error: error.message
    })
  }
})

// Confirm payment
export const confirmPayment = asyncHandler(async (req, res) => {
  const { orderId, paymentIntentId } = req.body

  const order = await Order.findById(orderId)

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    })
  }

  if (order.user.toString() !== req.user._id.toString()) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized'
    })
  }

  try {
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status === 'succeeded') {
      order.paymentInfo.paymentStatus = 'completed'
      order.paymentInfo.paidAt = new Date()
      await order.updateStatus('confirmed', 'Payment confirmed')

      res.status(200).json({
        success: true,
        message: 'Payment confirmed successfully',
        order
      })
    } else {
      res.status(400).json({
        success: false,
        message: 'Payment not successful'
      })
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to confirm payment',
      error: error.message
    })
  }
})

// Admin: Get all orders
export const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1
  const limit = parseInt(req.query.limit) || 10
  const status = req.query.status
  const skip = (page - 1) * limit

  const filter = {}
  if (status && status !== 'all') {
    filter.status = status
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .populate('items.product', 'title')
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)

  const totalOrders = await Order.countDocuments(filter)
  const totalPages = Math.ceil(totalOrders / limit)

  // Calculate statistics
  const stats = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalRevenue: { $sum: '$pricing.total' },
        avgOrderValue: { $avg: '$pricing.total' },
        pendingOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
        },
        completedOrders: {
          $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] }
        }
      }
    }
  ])

  res.status(200).json({
    success: true,
    orders,
    pagination: {
      currentPage: page,
      totalPages,
      totalOrders,
      hasNext: page < totalPages,
      hasPrev: page > 1
    },
    stats: stats[0] || {
      totalOrders: 0,
      totalRevenue: 0,
      avgOrderValue: 0,
      pendingOrders: 0,
      completedOrders: 0
    }
  })
})

// Admin: Update order status
export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params
  const { status, trackingNumber, carrier, adminNotes } = req.body

  const order = await Order.findById(id)

  if (!order) {
    return res.status(404).json({
      success: false,
      message: 'Order not found'
    })
  }

  // Update tracking info if provided
  if (trackingNumber || carrier) {
    order.trackingInfo.trackingNumber = trackingNumber || order.trackingInfo.trackingNumber
    order.trackingInfo.carrier = carrier || order.trackingInfo.carrier
    if (trackingNumber && carrier) {
      order.trackingInfo.trackingUrl = `https://www.${carrier.toLowerCase()}.com/tracking/${trackingNumber}`
    }
  }

  // Update admin notes
  if (adminNotes) {
    order.notes.adminNotes = adminNotes
  }

  // Update status
  if (status) {
    await order.updateStatus(status, `Status updated by admin${adminNotes ? `: ${adminNotes}` : ''}`)
  } else {
    await order.save()
  }

  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email')
    .populate('items.product', 'title')

  res.status(200).json({
    success: true,
    message: 'Order updated successfully',
    order: populatedOrder
  })
})
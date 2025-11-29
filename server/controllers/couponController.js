import Coupon from '../models/Coupon.js'
import asyncHandler from '../middleware/asyncHandler.js'

// @desc    Get all coupons
// @route   GET /api/admin/coupons
// @access  Private/Admin
const getCoupons = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, search, status, type } = req.query
  
  let query = {}
  
  if (search) {
    query.$or = [
      { code: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } }
    ]
  }
  
  if (type) {
    query.type = type
  }

  // Status filter logic will be handled on frontend
  const coupons = await Coupon.find(query)
    .populate('createdBy', 'name')
    .sort({ createdAt: -1 })
    .limit(limit * 1)
    .skip((page - 1) * limit)
    .exec()

  const count = await Coupon.countDocuments(query)

  res.json({
    success: true,
    coupons,
    totalPages: Math.ceil(count / limit),
    currentPage: page,
    total: count
  })
})

// @desc    Get single coupon
// @route   GET /api/admin/coupons/:id
// @access  Private/Admin
const getCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id)
    .populate('createdBy', 'name')
    .populate('applicableProducts', 'title')

  if (!coupon) {
    res.status(404)
    throw new Error('Coupon not found')
  }

  res.json({
    success: true,
    coupon
  })
})

// @desc    Create new coupon
// @route   POST /api/admin/coupons
// @access  Private/Admin
const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    type,
    value,
    minimumAmount,
    maximumDiscount,
    description,
    expiresAt,
    usageLimit,
    applicableProducts,
    applicableCategories
  } = req.body

  // Check if coupon code already exists
  const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() })
  
  if (existingCoupon) {
    res.status(400)
    throw new Error('Coupon code already exists')
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    type,
    value: type === 'free_shipping' ? 0 : value,
    minimumAmount,
    maximumDiscount,
    description,
    expiresAt,
    usageLimit,
    applicableProducts,
    applicableCategories,
    createdBy: req.user._id
  })

  res.status(201).json({
    success: true,
    message: 'Coupon created successfully',
    coupon
  })
})

// @desc    Update coupon
// @route   PUT /api/admin/coupons/:id
// @access  Private/Admin
const updateCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    type,
    value,
    minimumAmount,
    maximumDiscount,
    description,
    expiresAt,
    usageLimit,
    isActive,
    applicableProducts,
    applicableCategories
  } = req.body

  const coupon = await Coupon.findById(req.params.id)

  if (!coupon) {
    res.status(404)
    throw new Error('Coupon not found')
  }

  // Check if new code conflicts with existing coupons
  if (code && code.toUpperCase() !== coupon.code) {
    const existingCoupon = await Coupon.findOne({ 
      code: code.toUpperCase(), 
      _id: { $ne: req.params.id } 
    })
    
    if (existingCoupon) {
      res.status(400)
      throw new Error('Coupon code already exists')
    }
  }

  // Update fields
  coupon.code = code ? code.toUpperCase() : coupon.code
  coupon.type = type || coupon.type
  coupon.value = type === 'free_shipping' ? 0 : (value !== undefined ? value : coupon.value)
  coupon.minimumAmount = minimumAmount !== undefined ? minimumAmount : coupon.minimumAmount
  coupon.maximumDiscount = maximumDiscount !== undefined ? maximumDiscount : coupon.maximumDiscount
  coupon.description = description || coupon.description
  coupon.expiresAt = expiresAt || coupon.expiresAt
  coupon.usageLimit = usageLimit !== undefined ? usageLimit : coupon.usageLimit
  coupon.isActive = isActive !== undefined ? isActive : coupon.isActive
  coupon.applicableProducts = applicableProducts || coupon.applicableProducts
  coupon.applicableCategories = applicableCategories || coupon.applicableCategories

  const updatedCoupon = await coupon.save()

  res.json({
    success: true,
    message: 'Coupon updated successfully',
    coupon: updatedCoupon
  })
})

// @desc    Delete coupon
// @route   DELETE /api/admin/coupons/:id
// @access  Private/Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id)

  if (!coupon) {
    res.status(404)
    throw new Error('Coupon not found')
  }

  await coupon.deleteOne()

  res.json({
    success: true,
    message: 'Coupon deleted successfully'
  })
})

// @desc    Validate coupon
// @route   POST /api/coupons/validate
// @access  Private
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderAmount, productIds, categories } = req.body

  if (!code) {
    res.status(400)
    throw new Error('Coupon code is required')
  }

  const coupon = await Coupon.findOne({ 
    code: code.toUpperCase() 
  })

  if (!coupon) {
    res.status(404)
    throw new Error('Invalid coupon code')
  }

  if (!coupon.canUse(orderAmount, productIds, categories)) {
    let message = 'Coupon is not valid'
    
    if (!coupon.isActive) {
      message = 'Coupon is inactive'
    } else if (new Date() > coupon.expiresAt) {
      message = 'Coupon has expired'
    } else if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      message = 'Coupon usage limit reached'
    } else if (orderAmount < coupon.minimumAmount) {
      message = `Minimum order amount is $${coupon.minimumAmount}`
    } else if (coupon.applicableProducts.length > 0) {
      message = 'Coupon not applicable to current products'
    } else if (coupon.applicableCategories.length > 0) {
      message = 'Coupon not applicable to current product categories'
    }
    
    res.status(400)
    throw new Error(message)
  }

  const discount = coupon.calculateDiscount(orderAmount)

  res.json({
    success: true,
    coupon: {
      _id: coupon._id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      discount,
      description: coupon.description
    },
    discount,
    message: 'Coupon is valid'
  })
})

// @desc    Apply coupon to order
// @route   POST /api/coupons/apply
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const { couponId } = req.body

  const coupon = await Coupon.findById(couponId)

  if (!coupon) {
    res.status(404)
    throw new Error('Coupon not found')
  }

  if (!coupon.isValid()) {
    res.status(400)
    throw new Error('Coupon is no longer valid')
  }

  // Increment usage count
  coupon.usageCount += 1
  await coupon.save()

  res.json({
    success: true,
    message: 'Coupon applied successfully',
    coupon
  })
})

export {
  getCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  validateCoupon,
  applyCoupon
}
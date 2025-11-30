import Product from '../models/Product.js'
import User from '../models/User.js'
import asyncHandler from 'express-async-handler'
import { validationResult } from 'express-validator'
import cloudinary from '../config/cloudinary.js'

// @desc    Get seller's products
// @route   GET /api/seller/products
// @access  Private (Seller/Admin)
const getSellerProducts = asyncHandler(async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10
    const search = req.query.search || ''
    const category = req.query.category || ''
    const status = req.query.status || 'all'

    // Build query for seller's products only
    let query = { sellerId: req.user._id }

    // Add search filter
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } }
      ]
    }

    // Add category filter
    if (category && category !== 'all') {
      query.category = category
    }

    // Add status filter
    if (status !== 'all') {
      if (status === 'approved') {
        query.isApproved = true
      } else if (status === 'pending') {
        query.isApproved = false
      } else if (status === 'active') {
        query.isActive = true
      } else if (status === 'inactive') {
        query.isActive = false
      }
    }

    const skip = (page - 1) * limit

    const products = await Product.find(query)
      .populate('sellerId', 'name email storeName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)

    const totalProducts = await Product.countDocuments(query)
    const totalPages = Math.ceil(totalProducts / limit)

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    })
  } catch (error) {
    console.error('Get seller products error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch products'
    })
  }
})

// @desc    Create new product (seller)
// @route   POST /api/seller/products
// @access  Private (Seller/Admin)
const createSellerProduct = asyncHandler(async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation errors',
        errors: errors.array()
      })
    }

    const {
      title,
      description,
      price,
      discountPrice,
      category,
      brand,
      stock,
      specifications,
      features,
      tags,
      images
    } = req.body

    // Validate required fields
    if (!title || !description || !price || !category || !stock) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: title, description, price, category, stock'
      })
    }

    // Validate price
    if (price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be greater than 0'
      })
    }

    // Validate discount price if provided
    if (discountPrice && discountPrice >= price) {
      return res.status(400).json({
        success: false,
        message: 'Discount price must be less than regular price'
      })
    }

    // Validate stock
    if (stock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock cannot be negative'
      })
    }

    // Create product object
    const productData = {
      title,
      description,
      price: parseFloat(price),
      category,
      brand: brand || '',
      stock: parseInt(stock),
      sellerId: req.user._id,
      // Auto-approval logic
      isApproved: req.user.role === 'admin' ? true : false,
      isActive: true
    }

    // Add optional fields
    if (discountPrice) {
      productData.discountPrice = parseFloat(discountPrice)
    }

    if (specifications && Array.isArray(specifications)) {
      productData.specifications = specifications
    }

    if (features && Array.isArray(features)) {
      productData.features = features
    }

    if (tags && Array.isArray(tags)) {
      productData.tags = tags
    }

    if (images && Array.isArray(images)) {
      productData.images = images
    }

    const product = await Product.create(productData)

    // Populate seller info
    await product.populate('sellerId', 'name email storeName')

    res.status(201).json({
      success: true,
      message: req.user.role === 'admin' 
        ? 'Product created and approved successfully' 
        : 'Product created successfully. Awaiting admin approval.',
      product
    })
  } catch (error) {
    console.error('Create seller product error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      })
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create product'
    })
  }
})

// @desc    Update seller product
// @route   PUT /api/seller/products/:id
// @access  Private (Seller/Admin)
const updateSellerProduct = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params
    
    const product = await Product.findById(id)
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // Check ownership (sellers can only edit their own products, admins can edit any)
    if (req.user.role === 'seller' && product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only edit your own products.'
      })
    }

    const {
      title,
      description,
      price,
      discountPrice,
      category,
      brand,
      stock,
      specifications,
      features,
      tags,
      images,
      isActive
    } = req.body

    // Validate price if provided
    if (price && price <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be greater than 0'
      })
    }

    // Validate discount price if provided
    if (discountPrice && price && discountPrice >= price) {
      return res.status(400).json({
        success: false,
        message: 'Discount price must be less than regular price'
      })
    }

    // Validate stock if provided
    if (stock !== undefined && stock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock cannot be negative'
      })
    }

    // Update fields
    const updateData = {}
    
    if (title) updateData.title = title
    if (description) updateData.description = description
    if (price) updateData.price = parseFloat(price)
    if (discountPrice !== undefined) updateData.discountPrice = discountPrice ? parseFloat(discountPrice) : null
    if (category) updateData.category = category
    if (brand !== undefined) updateData.brand = brand
    if (stock !== undefined) updateData.stock = parseInt(stock)
    if (specifications) updateData.specifications = specifications
    if (features) updateData.features = features
    if (tags) updateData.tags = tags
    if (images) updateData.images = images
    if (isActive !== undefined) updateData.isActive = isActive

    // If seller updates product, set approval to false (needs re-approval)
    if (req.user.role === 'seller') {
      updateData.isApproved = false
    }

    updateData.updatedAt = new Date()

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).populate('sellerId', 'name email storeName')

    res.status(200).json({
      success: true,
      message: req.user.role === 'admin' 
        ? 'Product updated successfully' 
        : 'Product updated successfully. Awaiting admin re-approval.',
      product: updatedProduct
    })
  } catch (error) {
    console.error('Update seller product error:', error)
    
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map(err => err.message)
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors
      })
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update product'
    })
  }
})

// @desc    Delete seller product
// @route   DELETE /api/seller/products/:id
// @access  Private (Seller/Admin)
const deleteSellerProduct = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params
    
    const product = await Product.findById(id)
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // Check ownership (sellers can only delete their own products, admins can delete any)
    if (req.user.role === 'seller' && product.sellerId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only delete your own products.'
      })
    }

    // Delete images from cloudinary if they exist
    if (product.images && product.images.length > 0) {
      for (const image of product.images) {
        if (image.publicId) {
          try {
            await cloudinary.uploader.destroy(image.publicId)
          } catch (cloudinaryError) {
            console.error('Cloudinary delete error:', cloudinaryError)
          }
        }
      }
    }

    await Product.findByIdAndDelete(id)

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    })
  } catch (error) {
    console.error('Delete seller product error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete product'
    })
  }
})

// @desc    Get single seller product
// @route   GET /api/seller/products/:id
// @access  Private (Seller/Admin)
const getSellerProduct = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params
    
    const product = await Product.findById(id).populate('sellerId', 'name email storeName')
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      })
    }

    // Check ownership (sellers can only view their own products, admins can view any)
    if (req.user.role === 'seller' && product.sellerId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own products.'
      })
    }

    res.status(200).json({
      success: true,
      product
    })
  } catch (error) {
    console.error('Get seller product error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch product'
    })
  }
})

// @desc    Get seller dashboard stats
// @route   GET /api/seller/dashboard/stats
// @access  Private (Seller/Admin)
const getSellerStats = asyncHandler(async (req, res) => {
  try {
    const sellerId = req.user._id

    // Get product counts
    const totalProducts = await Product.countDocuments({ sellerId })
    const approvedProducts = await Product.countDocuments({ sellerId, isApproved: true })
    const pendingProducts = await Product.countDocuments({ sellerId, isApproved: false })
    const activeProducts = await Product.countDocuments({ sellerId, isActive: true })

    // Get recent products
    const recentProducts = await Product.find({ sellerId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title price isApproved isActive createdAt')

    res.status(200).json({
      success: true,
      stats: {
        totalProducts,
        approvedProducts,
        pendingProducts,
        activeProducts,
        recentProducts
      }
    })
  } catch (error) {
    console.error('Get seller stats error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch seller statistics'
    })
  }
})

export {
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  getSellerStats
}
import asyncHandler from 'express-async-handler';
import { body, validationResult } from 'express-validator';
import Product from '../models/Product.js';
import cloudinary from '../config/cloudinary.js';

// @desc    Get all products with filtering, sorting, pagination
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  // Build filter object
  const filter = { isActive: true };

  // Category filter
  if (req.query.category && req.query.category !== 'All') {
    filter.category = req.query.category;
  }

  // Price range filter
  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {};
    if (req.query.minPrice) {
      filter.price.$gte = parseFloat(req.query.minPrice);
    }
    if (req.query.maxPrice) {
      filter.price.$lte = parseFloat(req.query.maxPrice);
    }
  }

  // Brand filter
  if (req.query.brand) {
    filter.brand = { $in: req.query.brand.split(',') };
  }

  // Rating filter
  if (req.query.rating) {
    filter.ratings = { $gte: parseFloat(req.query.rating) };
  }

  // Search filter
  if (req.query.search) {
    filter.$text = { $search: req.query.search };
  }

  // Build sort object
  let sort = {};
  switch (req.query.sort) {
    case 'price-low-high':
      sort = { price: 1 };
      break;
    case 'price-high-low':
      sort = { price: -1 };
      break;
    case 'rating':
      sort = { ratings: -1 };
      break;
    case 'newest':
      sort = { createdAt: -1 };
      break;
    case 'oldest':
      sort = { createdAt: 1 };
      break;
    case 'name-a-z':
      sort = { title: 1 };
      break;
    case 'name-z-a':
      sort = { title: -1 };
      break;
    default:
      sort = { createdAt: -1 };
  }

  try {
    const products = await Product.find(filter)
      .sort(sort)
      .limit(limit)
      .skip(skip)
      .populate('createdBy', 'name')
      .select('-reviews'); // Exclude reviews for performance

    const totalProducts = await Product.countDocuments(filter);
    const totalPages = Math.ceil(totalProducts / limit);

    // Get unique categories and brands for filters
    const categories = await Product.distinct('category', { isActive: true });
    const brands = await Product.distinct('brand', { isActive: true });

    res.status(200).json({
      success: true,
      products,
      pagination: {
        currentPage: page,
        totalPages,
        totalProducts,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      filters: {
        categories,
        brands
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error fetching products',
      error: error.message
    });
  }
});

// @desc    Get single product by ID or slug
// @route   GET /api/products/:id
// @access  Public
const getProduct = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  let product;
  
  // Check if id is a valid ObjectId or treat as slug
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    product = await Product.findById(id)
      .populate('reviews.user', 'name avatar')
      .populate('createdBy', 'name');
  } else {
    product = await Product.findOne({ slug: id, isActive: true })
      .populate('reviews.user', 'name avatar')
      .populate('createdBy', 'name');
  }

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  // Get related products (same category, excluding current product)
  const relatedProducts = await Product.find({
    category: product.category,
    _id: { $ne: product._id },
    isActive: true
  })
    .limit(4)
    .select('title price discountPrice images ratings numOfReviews slug');

  res.status(200).json({
    success: true,
    product,
    relatedProducts
  });
});

// @desc    Create product review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  const productId = req.params.id;

  // Validation
  await body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5')
    .run(req);
  
  await body('comment')
    .isLength({ min: 10, max: 500 })
    .withMessage('Comment must be between 10 and 500 characters')
    .run(req);

  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array()
    });
  }

  const product = await Product.findById(productId);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: 'Product not found'
    });
  }

  // Check if user already reviewed this product
  const existingReview = product.reviews.find(
    review => review.user.toString() === req.user._id.toString()
  );

  if (existingReview) {
    return res.status(400).json({
      success: false,
      message: 'You have already reviewed this product'
    });
  }

  // Add review
  const review = {
    user: req.user._id,
    name: req.user.name,
    rating: Number(rating),
    comment
  };

  product.reviews.push(review);
  product.updateRatings();

  await product.save();

  res.status(201).json({
    success: true,
    message: 'Review added successfully',
    product: await Product.findById(productId)
      .populate('reviews.user', 'name avatar')
      .populate('createdBy', 'name')
  });
});

// @desc    Get featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ 
    isFeatured: true, 
    isActive: true 
  })
    .limit(8)
    .sort({ createdAt: -1 })
    .select('title price discountPrice images ratings numOfReviews slug');

  res.status(200).json({
    success: true,
    products
  });
});

// @desc    Get products by category
// @route   GET /api/products/category/:category
// @access  Public
const getProductsByCategory = asyncHandler(async (req, res) => {
  const { category } = req.params;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const products = await Product.find({ 
    category, 
    isActive: true 
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .skip(skip)
    .select('title price discountPrice images ratings numOfReviews slug');

  const totalProducts = await Product.countDocuments({ category, isActive: true });
  const totalPages = Math.ceil(totalProducts / limit);

  res.status(200).json({
    success: true,
    products,
    pagination: {
      currentPage: page,
      totalPages,
      totalProducts,
      hasNext: page < totalPages,
      hasPrev: page > 1
    }
  });
});

export {
  getProducts,
  getProduct,
  createProductReview,
  getFeaturedProducts,
  getProductsByCategory
};
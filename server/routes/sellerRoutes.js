import express from 'express'
import { body } from 'express-validator'
import sellerMiddleware from '../middleware/sellerMiddleware.js'
import {
  getSellerProducts,
  createSellerProduct,
  updateSellerProduct,
  deleteSellerProduct,
  getSellerProduct,
  getSellerStats
} from '../controllers/sellerController.js'

const router = express.Router()

// Validation middleware
const validateProduct = [
  body('title')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Title must be between 3 and 200 characters'),
  body('description')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
  body('price')
    .isFloat({ min: 0.01 })
    .withMessage('Price must be a positive number'),
  body('discountPrice')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Discount price must be a positive number'),
  body('category')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Category must be between 2 and 50 characters'),
  body('brand')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Brand must be less than 50 characters'),
  body('stock')
    .isInt({ min: 0 })
    .withMessage('Stock must be a non-negative integer'),
  body('specifications')
    .optional()
    .isArray()
    .withMessage('Specifications must be an array'),
  body('features')
    .optional()
    .isArray()
    .withMessage('Features must be an array'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('images')
    .optional()
    .isArray()
    .withMessage('Images must be an array')
]

// @route   GET /api/seller/dashboard/stats
// @desc    Get seller dashboard statistics
// @access  Private (Seller/Admin)
router.get('/dashboard/stats', sellerMiddleware, getSellerStats)

// @route   GET /api/seller/products
// @desc    Get seller's products with pagination and filters
// @access  Private (Seller/Admin)
router.get('/products', sellerMiddleware, getSellerProducts)

// @route   POST /api/seller/products
// @desc    Create new product (seller)
// @access  Private (Seller/Admin)
router.post('/products', sellerMiddleware, validateProduct, createSellerProduct)

// @route   GET /api/seller/products/:id
// @desc    Get single seller product
// @access  Private (Seller/Admin)
router.get('/products/:id', sellerMiddleware, getSellerProduct)

// @route   PUT /api/seller/products/:id
// @desc    Update seller product
// @access  Private (Seller/Admin)
router.put('/products/:id', sellerMiddleware, validateProduct, updateSellerProduct)

// @route   DELETE /api/seller/products/:id
// @desc    Delete seller product
// @access  Private (Seller/Admin)
router.delete('/products/:id', sellerMiddleware, deleteSellerProduct)

export default router
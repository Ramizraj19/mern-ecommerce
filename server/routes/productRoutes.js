import express from 'express';
import {
  getProducts,
  getProduct,
  createProductReview,
  getFeaturedProducts,
  getProductsByCategory
} from '../controllers/productController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/featured', getFeaturedProducts);
router.get('/category/:category', getProductsByCategory);
router.get('/:id', optionalAuth, getProduct);

// Protected routes
router.post('/:id/reviews', protect, createProductReview);

export default router;
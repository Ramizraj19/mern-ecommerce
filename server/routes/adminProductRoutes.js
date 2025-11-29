import express from 'express';
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleProductStatus,
  getProductAnalytics,
  uploadImages
} from '../controllers/adminProductController.js';
import { adminOnly } from '../middleware/adminMiddleware.js';

const router = express.Router();

// All routes are admin protected
router.use(adminOnly);

// Product management routes
router.get('/', getAdminProducts);
router.post('/', uploadImages, createProduct);
router.put('/:id', uploadImages, updateProduct);
router.delete('/:id', deleteProduct);

// Additional admin routes
router.patch('/:id/toggle-status', toggleProductStatus);
router.get('/analytics/overview', getProductAnalytics);

export default router;
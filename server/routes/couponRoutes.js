import express from 'express'
const router = express.Router()
import {
  validateCoupon,
  applyCoupon
} from '../controllers/couponController.js'
import { protect } from '../middleware/authMiddleware.js'

// Public coupon routes
router.post('/validate', protect, validateCoupon)
router.post('/apply', protect, applyCoupon)

export default router
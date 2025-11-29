import express from 'express'
const router = express.Router()
import {
  getDashboardData,
  getAllOrders,
  updateOrderStatus,
  processRefund,
  getAllCustomers,
  getReportsData
} from '../controllers/adminController.js'
import {
  getCoupons,
  getCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon
} from '../controllers/couponController.js'
import { protect, admin } from '../middleware/authMiddleware.js'

// Dashboard routes
router.get('/dashboard', protect, admin, getDashboardData)
router.get('/reports', protect, admin, getReportsData)

// Order management routes
router.get('/orders', protect, admin, getAllOrders)
router.put('/orders/:id/status', protect, admin, updateOrderStatus)
router.post('/orders/:id/refund', protect, admin, processRefund)

// Customer management routes
router.get('/customers', protect, admin, getAllCustomers)

// Coupon management routes
router.route('/coupons')
  .get(protect, admin, getCoupons)
  .post(protect, admin, createCoupon)

router.route('/coupons/:id')
  .get(protect, admin, getCoupon)
  .put(protect, admin, updateCoupon)
  .delete(protect, admin, deleteCoupon)

export default router
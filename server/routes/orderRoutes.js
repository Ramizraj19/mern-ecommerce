import express from 'express'
import {
  createOrder,
  getUserOrders,
  getOrderById,
  cancelOrder,
  createPaymentIntent,
  confirmPayment,
  getAllOrders,
  updateOrderStatus
} from '../controllers/orderController.js'
import { protect, admin } from '../middleware/authMiddleware.js'

const router = express.Router()

// User order routes
router.use(protect)
router.post('/', createOrder)
router.get('/user', getUserOrders)
router.get('/:id', getOrderById)
router.put('/:id/cancel', cancelOrder)
router.post('/payment/create-intent', createPaymentIntent)
router.post('/payment/confirm', confirmPayment)

// Admin routes
router.get('/admin/all', admin, getAllOrders)
router.put('/admin/:id/status', admin, updateOrderStatus)

export default router
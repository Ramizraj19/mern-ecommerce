import express from 'express'
import {
  addToCart,
  getCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
  removeCoupon
} from '../controllers/cartController.js'

const router = express.Router()

// Cart routes
router.post('/add', addToCart)
router.get('/', getCart)
router.put('/update', updateCartItem)
router.delete('/remove/:productId', removeFromCart)
router.delete('/clear', clearCart)
router.post('/coupon/apply', applyCoupon)
router.delete('/coupon/remove', removeCoupon)

export default router
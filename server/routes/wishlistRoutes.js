import express from 'express'
import { protect } from '../middleware/authMiddleware.js'
import asyncHandler from 'express-async-handler'
import User from '../models/User.js'

const router = express.Router()

// @desc    Get user wishlist
// @route   GET /api/wishlist
// @access  Private
const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist')
  
  res.status(200).json({
    success: true,
    wishlist: user.wishlist || []
  })
})

// @desc    Add product to wishlist
// @route   POST /api/wishlist/:productId
// @access  Private
const addToWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params
  
  const user = await User.findById(req.user.id)
  
  if (!user.wishlist) {
    user.wishlist = []
  }
  
  if (!user.wishlist.includes(productId)) {
    user.wishlist.push(productId)
    await user.save()
  }
  
  res.status(200).json({
    success: true,
    message: 'Product added to wishlist'
  })
})

// @desc    Remove product from wishlist
// @route   DELETE /api/wishlist/:productId
// @access  Private
const removeFromWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.params
  
  const user = await User.findById(req.user.id)
  
  if (user.wishlist) {
    user.wishlist = user.wishlist.filter(id => id.toString() !== productId)
    await user.save()
  }
  
  res.status(200).json({
    success: true,
    message: 'Product removed from wishlist'
  })
})

router.route('/')
  .get(protect, getWishlist)

router.route('/:productId')
  .post(protect, addToWishlist)
  .delete(protect, removeFromWishlist)

export default router
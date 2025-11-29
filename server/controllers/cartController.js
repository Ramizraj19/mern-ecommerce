import asyncHandler from '../middleware/asyncHandler.js'
import Product from '../models/Product.js'

// Get cart items from session/user
export const getCart = asyncHandler(async (req, res) => {
  // For now, cart is stored in session or localStorage
  // In production, you might want to store cart in database for logged-in users
  const cart = req.session.cart || []
  
  // Populate product details for cart items
  const populatedCart = await Promise.all(
    cart.map(async (item) => {
      try {
        const product = await Product.findById(item.productId).select('title price discountPrice images stock isActive')
        if (!product || !product.isActive) {
          return null
        }
        
        return {
          ...item,
          product: {
            _id: product._id,
            title: product.title,
            price: product.price,
            discountPrice: product.discountPrice,
            image: product.images[0]?.url || '',
            stock: product.stock
          }
        }
      } catch (error) {
        return null
      }
    })
  )
  
  // Filter out null items (deleted products)
  const validCart = populatedCart.filter(item => item !== null)
  
  // Update session with valid items
  req.session.cart = validCart
  
  res.status(200).json({
    success: true,
    cartItems: validCart,
    itemCount: validCart.reduce((total, item) => total + item.quantity, 0),
    subtotal: validCart.reduce((total, item) => {
      const price = item.product.discountPrice || item.product.price
      return total + (price * item.quantity)
    }, 0)
  })
})

// Add item to cart
export const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity = 1 } = req.body
  
  if (!productId) {
    return res.status(400).json({
      success: false,
      message: 'Product ID is required'
    })
  }
  
  // Verify product exists and is active
  const product = await Product.findById(productId)
  if (!product || !product.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Product not found or unavailable'
    })
  }
  
  // Check stock availability
  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: 'Insufficient stock available'
    })
  }
  
  // Initialize cart if it doesn't exist
  if (!req.session.cart) {
    req.session.cart = []
  }
  
  // Check if item already exists in cart
  const existingItemIndex = req.session.cart.findIndex(
    item => item.productId.toString() === productId.toString()
  )
  
  if (existingItemIndex > -1) {
    // Update quantity
    const newQuantity = req.session.cart[existingItemIndex].quantity + parseInt(quantity)
    
    if (newQuantity > product.stock) {
      return res.status(400).json({
        success: false,
        message: `Cannot add more items. Only ${product.stock} items available.`
      })
    }
    
    req.session.cart[existingItemIndex].quantity = newQuantity
    req.session.cart[existingItemIndex].updatedAt = new Date()
  } else {
    // Add new item
    req.session.cart.push({
      productId,
      quantity: parseInt(quantity),
      addedAt: new Date(),
      updatedAt: new Date()
    })
  }
  
  // Save session
  req.session.save((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to save cart'
      })
    }
    
    res.status(200).json({
      success: true,
      message: 'Item added to cart successfully',
      cartItemCount: req.session.cart.reduce((total, item) => total + item.quantity, 0)
    })
  })
})

// Update cart item quantity
export const updateCartItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body
  
  if (!productId || !quantity) {
    return res.status(400).json({
      success: false,
      message: 'Product ID and quantity are required'
    })
  }
  
  if (quantity < 1) {
    return res.status(400).json({
      success: false,
      message: 'Quantity must be at least 1'
    })
  }
  
  // Verify product exists and check stock
  const product = await Product.findById(productId)
  if (!product || !product.isActive) {
    return res.status(404).json({
      success: false,
      message: 'Product not found or unavailable'
    })
  }
  
  if (product.stock < quantity) {
    return res.status(400).json({
      success: false,
      message: `Only ${product.stock} items available`
    })
  }
  
  // Find and update item in cart
  if (!req.session.cart) {
    return res.status(404).json({
      success: false,
      message: 'Cart is empty'
    })
  }
  
  const itemIndex = req.session.cart.findIndex(
    item => item.productId.toString() === productId.toString()
  )
  
  if (itemIndex === -1) {
    return res.status(404).json({
      success: false,
      message: 'Item not found in cart'
    })
  }
  
  req.session.cart[itemIndex].quantity = parseInt(quantity)
  req.session.cart[itemIndex].updatedAt = new Date()
  
  req.session.save((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update cart'
      })
    }
    
    res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
      cartItemCount: req.session.cart.reduce((total, item) => total + item.quantity, 0)
    })
  })
})

// Remove item from cart
export const removeFromCart = asyncHandler(async (req, res) => {
  const { productId } = req.params
  
  if (!req.session.cart || req.session.cart.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Cart is empty'
    })
  }
  
  const initialLength = req.session.cart.length
  req.session.cart = req.session.cart.filter(
    item => item.productId.toString() !== productId.toString()
  )
  
  if (req.session.cart.length === initialLength) {
    return res.status(404).json({
      success: false,
      message: 'Item not found in cart'
    })
  }
  
  req.session.save((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to remove item from cart'
      })
    }
    
    res.status(200).json({
      success: true,
      message: 'Item removed from cart successfully',
      cartItemCount: req.session.cart.reduce((total, item) => total + item.quantity, 0)
    })
  })
})

// Clear entire cart
export const clearCart = asyncHandler(async (req, res) => {
  req.session.cart = []
  
  req.session.save((err) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Failed to clear cart'
      })
    }
    
    res.status(200).json({
      success: true,
      message: 'Cart cleared successfully'
    })
  })
})

// Apply coupon/discount
export const applyCoupon = asyncHandler(async (req, res) => {
  const { couponCode } = req.body
  
  // TODO: Implement coupon validation logic
  // For now, return a sample discount
  const validCoupons = {
    'SAVE10': { discount: 10, type: 'percentage' },
    'WELCOME20': { discount: 20, type: 'percentage' },
    'FLAT50': { discount: 50, type: 'fixed' }
  }
  
  if (!validCoupons[couponCode.toUpperCase()]) {
    return res.status(400).json({
      success: false,
      message: 'Invalid coupon code'
    })
  }
  
  const coupon = validCoupons[couponCode.toUpperCase()]
  
  res.status(200).json({
    success: true,
    message: 'Coupon applied successfully',
    coupon: {
      code: couponCode.toUpperCase(),
      ...coupon
    }
  })
})

// Remove coupon from cart
export const removeCoupon = asyncHandler(async (req, res) => {
  // Remove coupon from session
  if (req.session.appliedCoupon) {
    delete req.session.appliedCoupon
  }
  
  res.status(200).json({
    success: true,
    message: 'Coupon removed successfully'
  })
})
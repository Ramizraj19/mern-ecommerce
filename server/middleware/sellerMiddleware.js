import jwt from 'jsonwebtoken'
import User from '../models/User.js'

// Protect routes for sellers and admins
const sellerMiddleware = async (req, res, next) => {
  try {
    let token

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      })
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      const user = await User.findById(decoded.id).select('-password')
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Token is not valid'
        })
      }

      // Check if user is seller or admin
      if (user.role !== 'seller' && user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Seller privileges required.'
        })
      }

      req.user = user
      next()
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: 'Token is not valid'
      })
    }
  } catch (error) {
    console.error('Seller middleware error:', error)
    return res.status(500).json({
      success: false,
      message: 'Server error'
    })
  }
}

export default sellerMiddleware
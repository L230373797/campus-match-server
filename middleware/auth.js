import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production'

// Generate JWT token
export const generateToken = (userId) => {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

// Verify JWT token middleware
export const protect = async (req, res, next) => {
  try {
    let token

    // Check for token in Authorization header
    if (req.headers.authorization?.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: '未授权，请先登录' 
      })
    }

    try {
      // Verify token
      const decoded = jwt.verify(token, JWT_SECRET)

      // Get user from token
      req.user = await User.findById(decoded.userId).select('-password')

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: '用户不存在'
        })
      }

      try {
        await req.user.updateLastActive()
      } catch (updateError) {
        console.error('Update last active failed:', updateError)
      }

      next()
    } catch (error) {
      console.error('Token verification failed:', error)
      return res.status(401).json({
        success: false,
        message: '登录已过期，请重新登录'
      })
    }
  } catch (error) {
    console.error('Auth middleware error:', error)
    return res.status(500).json({ 
      success: false, 
      message: '服务器错误' 
    })
  }
}

export const requireAdmin = (req, res, next) => {
  if (!req.user?.isAdmin) {
    return res.status(403).json({
      success: false,
      message: '仅管理员可操作'
    })
  }

  next()
}

// Optional auth - doesn't require token but attaches user if available
export const optionalAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1]
    
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET)
        req.user = await User.findById(decoded.userId).select('-password')
      } catch (error) {
        // Invalid token, continue without user
      }
    }
    
    next()
  } catch (error) {
    next()
  }
}

import { RateLimiterMemory } from 'rate-limiter-flexible'

// Create rate limiters
const apiLimiter = new RateLimiterMemory({
  keyPrefix: 'api',
  points: 100, // 100 requests
  duration: 60, // per minute
})

const authLimiter = new RateLimiterMemory({
  keyPrefix: 'auth',
  points: 5, // 5 attempts
  duration: 60, // per minute
})

const messageLimiter = new RateLimiterMemory({
  keyPrefix: 'message',
  points: 30, // 30 messages
  duration: 60, // per minute
})

// Generic rate limiter middleware
export const rateLimiter = (limiter) => async (req, res, next) => {
  try {
    // Use IP address or user ID as key
    const key = req.user?._id || req.ip
    await limiter.consume(key)
    next()
  } catch (rejRes) {
    res.status(429).json({
      success: false,
      message: '请求过于频繁，请稍后再试',
      retryAfter: Math.round(rejRes.msBeforeNext / 1000)
    })
  }
}

// Specific limiters
export const apiRateLimiter = rateLimiter(apiLimiter)
export const authRateLimiter = rateLimiter(authLimiter)
export const messageRateLimiter = rateLimiter(messageLimiter)

// Compression middleware
export const compression = (req, res, next) => {
  // Check if client accepts gzip
  const acceptEncoding = req.headers['accept-encoding'] || ''
  
  if (acceptEncoding.includes('gzip')) {
    res.setHeader('Content-Encoding', 'gzip')
  }
  
  next()
}

import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import compression from 'compression'
import dotenv from 'dotenv'
import { createServer } from 'http'
import { Server } from 'socket.io'

import connectDB from './config/database.js'
import { apiRateLimiter } from './middleware/rateLimiter.js'

// Route imports
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import matchRoutes from './routes/matches.js'
import messageRoutes from './routes/messages.js'

// Load env vars
dotenv.config()

// Connect to database
connectDB()

const app = express()
const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
})

// Middleware
app.use(helmet())
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:3000')
  .split(',')
  .map(origin => origin.trim())
  .filter(Boolean)

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true
}))
app.use(compression()) // Enable gzip compression
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))

// Apply rate limiting to all API routes
app.use('/api', apiRateLimiter)

// Request logging (development only)
if (process.env.NODE_ENV === 'development') {
  app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`)
    next()
  })
}

// API Routes
app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/matches', matchRoutes)
app.use('/api/messages', messageRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  })
})

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id)

  // Join match room
  socket.on('join-match', (matchId) => {
    socket.join(`match-${matchId}`)
    console.log(`Socket ${socket.id} joined match-${matchId}`)
  })

  // Leave match room
  socket.on('leave-match', (matchId) => {
    socket.leave(`match-${matchId}`)
    console.log(`Socket ${socket.id} left match-${matchId}`)
  })

  // Handle new message
  socket.on('send-message', (data) => {
    const { matchId, message } = data
    socket.to(`match-${matchId}`).emit('new-message', message)
  })

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { matchId, isTyping } = data
    socket.to(`match-${matchId}`).emit('user-typing', { isTyping })
  })

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id)
  })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found'
  })
})

// Error handler
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  })
})

// Start server
const PORT = process.env.PORT || 5000

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`)
})

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
  console.error('Unhandled Rejection:', err)
  // Close server & exit process
  httpServer.close(() => process.exit(1))
})

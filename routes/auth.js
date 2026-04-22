import express from 'express'
import User from '../models/User.js'
import { generateToken, protect } from '../middleware/auth.js'
import { registerValidation, loginValidation } from '../middleware/validation.js'

const router = express.Router()

// @route   POST /api/auth/register
// @desc    Register new user
// @access  Public
router.post('/register', registerValidation, async (req, res) => {
  try {
    const { email, password, studentId, school, nickname, grade, major, college, campusCardImage } = req.body

    // Check if user already exists
    const existingUser = await User.findOne({ 
      $or: [{ email }, { studentId }] 
    })

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: '用户已存在'
      })
    }

    // Create new user
    const user = await User.create({
      email,
      password,
      studentId,
      school,
      nickname,
      grade,
      major,
      college,
      campusCardImage,
      verificationStatus: 'pending',
      verificationBadge: school ? `${school} 认证` : ''
    })

    // Generate token
    const token = generateToken(user._id)

    res.status(201).json({
      success: true,
      message: '注册成功',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          school: user.school,
          grade: user.grade,
          major: user.major,
          college: user.college,
          isVerified: user.isVerified,
          isAdmin: user.isAdmin,
          verificationStatus: user.verificationStatus,
          verificationBadge: user.verificationBadge
        }
      }
    })
  } catch (error) {
    console.error('Register error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/auth/login
// @desc    Login user
// @access  Public
router.post('/login', loginValidation, async (req, res) => {
  try {
    const { email, password } = req.body

    // Find user
    const user = await User.findOne({ email })

    if (!user) {
      return res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      })
    }

    // Check password
    const isMatch = await user.comparePassword(password)

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: '邮箱或密码错误'
      })
    }

    // Generate token
    const token = generateToken(user._id)

    res.json({
      success: true,
      message: '登录成功',
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          nickname: user.nickname,
          school: user.school,
          grade: user.grade,
          major: user.major,
          college: user.college,
          isVerified: user.isVerified,
          isAdmin: user.isAdmin,
          verificationStatus: user.verificationStatus,
          verificationBadge: user.verificationBadge
        }
      }
    })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', protect, async (req, res) => {
  try {
    res.json({
      success: true,
      data: {
        user: {
          id: req.user._id,
          email: req.user.email,
          nickname: req.user.nickname,
          school: req.user.school,
          grade: req.user.grade,
          major: req.user.major,
          college: req.user.college,
          dormArea: req.user.dormArea,
          campusZone: req.user.campusZone,
          bio: req.user.bio,
          tags: req.user.tags,
          sceneTags: req.user.sceneTags,
          matchModes: req.user.matchModes,
          schedule: req.user.schedule,
          idealScene: req.user.idealScene,
          relationshipGoal: req.user.relationshipGoal,
          allowAnonymousMatch: req.user.allowAnonymousMatch,
          allowOfflineEvents: req.user.allowOfflineEvents,
          avatar: req.user.avatar,
          isVerified: req.user.isVerified,
          isAdmin: req.user.isAdmin,
          verificationStatus: req.user.verificationStatus,
          verificationBadge: req.user.verificationBadge,
          membership: req.user.membership,
          stats: req.user.stats
        }
      }
    })
  } catch (error) {
    console.error('Get me error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

export default router

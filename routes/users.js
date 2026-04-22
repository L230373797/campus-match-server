import express from 'express'
import User from '../models/User.js'
import { protect, requireAdmin } from '../middleware/auth.js'
import { updateProfileValidation } from '../middleware/validation.js'

const router = express.Router()

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password')
    
    res.json({
      success: true,
      data: { user }
    })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', protect, updateProfileValidation, async (req, res) => {
  try {
    const {
      nickname,
      bio,
      tags,
      sceneTags,
      avatar,
      grade,
      major,
      college,
      dormArea,
      campusZone,
      schedule,
      idealScene,
      relationshipGoal,
      matchModes,
      allowAnonymousMatch,
      allowOfflineEvents,
      campusCardImage
    } = req.body

    const updates = {
      nickname,
      bio,
      tags,
      sceneTags,
      avatar,
      grade,
      major,
      college,
      dormArea,
      campusZone,
      schedule,
      idealScene,
      relationshipGoal,
      matchModes,
      allowAnonymousMatch,
      allowOfflineEvents,
      campusCardImage
    }

    Object.keys(updates).forEach((key) => updates[key] === undefined && delete updates[key])
    
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updates },
      { new: true }
    ).select('-password')

    res.json({
      success: true,
      message: '资料更新成功',
      data: { user }
    })
  } catch (error) {
    console.error('Update profile error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/users/verification/request
// @desc    Submit school verification request
// @access  Private
router.post('/verification/request', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      })
    }

    if (!user.campusCardImage) {
      return res.status(400).json({
        success: false,
        message: '请先在资料页填写校园卡图片地址后再提交认证'
      })
    }

    user.verificationStatus = 'pending'
    user.isVerified = false
    user.verificationRequestedAt = new Date()
    user.verificationRejectedAt = null
    user.verificationNotes = ''
    user.verificationBadge = user.school ? `${user.school} 认证审核中` : '认证审核中'

    await user.save()

    res.json({
      success: true,
      message: '认证申请已提交',
      data: { user }
    })
  } catch (error) {
    console.error('Submit verification request error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   GET /api/users/verification/pending
// @desc    Get pending verification requests
// @access  Private
router.get('/verification/pending', protect, requireAdmin, async (req, res) => {
  try {
    const users = await User.find({ verificationStatus: 'pending' })
      .select('-password -email')
      .sort({ verificationRequestedAt: 1, createdAt: 1 })
      .lean()

    res.json({
      success: true,
      data: { users }
    })
  } catch (error) {
    console.error('Get pending verification requests error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/users/verification/review
// @desc    Review school verification request (local admin/manual)
// @access  Private
router.post('/verification/review', protect, requireAdmin, async (req, res) => {
  try {
    const { userId, action, notes = '' } = req.body

    if (!userId || !['approve', 'reject'].includes(action)) {
      return res.status(400).json({
        success: false,
        message: '参数不完整'
      })
    }

    const targetUser = await User.findById(userId)

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      })
    }

    if (action === 'approve') {
      targetUser.verificationStatus = 'approved'
      targetUser.isVerified = true
      targetUser.verifiedAt = new Date()
      targetUser.verificationRejectedAt = null
      targetUser.verificationBadge = targetUser.school ? `${targetUser.school} 认证` : '已认证'
    } else {
      targetUser.verificationStatus = 'rejected'
      targetUser.isVerified = false
      targetUser.verificationRejectedAt = new Date()
      targetUser.verificationBadge = targetUser.school ? `${targetUser.school} 认证未通过` : '认证未通过'
    }

    targetUser.verificationNotes = notes
    await targetUser.save()

    res.json({
      success: true,
      message: action === 'approve' ? '认证已通过' : '认证已驳回',
      data: { user: targetUser }
    })
  } catch (error) {
    console.error('Review verification request error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   GET /api/users/recommendations
// @desc    Get recommended users
// @access  Private
router.get('/recommendations', protect, async (req, res) => {
  try {
    const { limit = 10, page = 1, mode, sceneTag, sameCampusOnly } = req.query

    const currentUser = await User.findById(req.user._id)

    const query = {
      _id: { $ne: req.user._id },
      school: currentUser.school,
      isVerified: true
    }

    if (mode) {
      query.matchModes = mode
    }

    if (sceneTag) {
      query.sceneTags = sceneTag
    }

    if (sameCampusOnly === 'true' && currentUser.campusZone) {
      query.campusZone = currentUser.campusZone
    }

    let recommendations = await User.find(query)
      .select('-password -email')
      .lean()

    recommendations = recommendations
      .map((user) => {
        let score = 0
        const sharedTags = (user.tags || []).filter((tag) => (currentUser.tags || []).includes(tag))
        const sharedScenes = (user.sceneTags || []).filter((tag) => (currentUser.sceneTags || []).includes(tag))
        const sharedModes = (user.matchModes || []).filter((tag) => (currentUser.matchModes || []).includes(tag))

        score += sharedTags.length * 2
        score += sharedScenes.length * 3
        score += sharedModes.length * 4

        if (currentUser.campusZone && user.campusZone && currentUser.campusZone === user.campusZone) score += 6
        if (currentUser.dormArea && user.dormArea && currentUser.dormArea === user.dormArea) score += 3
        if (user.verificationStatus === 'approved') score += 8

        return {
          ...user,
          recommendationScore: score,
          sharedTags,
          sharedScenes,
          sharedModes
        }
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)

    const total = recommendations.length
    const paginatedUsers = recommendations.slice((parseInt(page) - 1) * parseInt(limit), parseInt(page) * parseInt(limit))

    res.json({
      success: true,
      data: {
        users: paginatedUsers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total
        }
      }
    })
  } catch (error) {
    console.error('Get recommendations error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   GET /api/users/:id
// @desc    Get user by ID (public profile)
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password -email')
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      })
    }

    // Increment view count
    await User.findByIdAndUpdate(req.params.id, {
      $inc: { 'stats.views': 1 }
    })

    res.json({
      success: true,
      data: { user }
    })
  } catch (error) {
    console.error('Get user error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

export default router

import express from 'express'
import Match from '../models/Match.js'
import User from '../models/User.js'
import { protect } from '../middleware/auth.js'

const router = express.Router()

// @route   POST /api/matches/like/:userId
// @desc    Like a user
// @access  Private
router.post('/like/:userId', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId
    const currentUserId = req.user._id

    // Check if target user exists
    const targetUser = await User.findById(targetUserId)
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      })
    }

    // Find or create match record
    let match = await Match.findOne({
      $or: [
        { userA: currentUserId, userB: targetUserId },
        { userA: targetUserId, userB: currentUserId }
      ]
    })

    let isNewMatch = false

    if (!match) {
      // Create new match
      match = await Match.create({
        userA: currentUserId,
        userB: targetUserId,
        likedByA: true
      })
    } else {
      // Update existing match
      if (match.userA.toString() === currentUserId.toString()) {
        match.likedByA = true
      } else {
        match.likedByB = true
      }
      
      // Check if it's a mutual match
      isNewMatch = match.checkMatch()
      await match.save()
    }

    // Increment likes count
    await User.findByIdAndUpdate(targetUserId, {
      $inc: { 'stats.likes': 1 }
    })

    res.json({
      success: true,
      data: {
        match,
        isNewMatch,
        message: isNewMatch ? '匹配成功！' : '已喜欢'
      }
    })
  } catch (error) {
    console.error('Like user error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/matches/skip/:userId
// @desc    Skip a user
// @access  Private
router.post('/skip/:userId', protect, async (req, res) => {
  try {
    const targetUserId = req.params.userId
    const currentUserId = req.user._id

    // Create or update match as rejected
    let match = await Match.findOne({
      $or: [
        { userA: currentUserId, userB: targetUserId },
        { userA: targetUserId, userB: currentUserId }
      ]
    })

    if (!match) {
      match = await Match.create({
        userA: currentUserId,
        userB: targetUserId,
        status: 'rejected'
      })
    } else {
      match.status = 'rejected'
      await match.save()
    }

    res.json({
      success: true,
      message: '已跳过'
    })
  } catch (error) {
    console.error('Skip user error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   GET /api/matches
// @desc    Get all matches for current user
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const matches = await Match.find({
      $or: [{ userA: req.user._id }, { userB: req.user._id }],
      status: 'matched'
    })
    .populate('userA', 'nickname avatar school grade major')
    .populate('userB', 'nickname avatar school grade major')
    .sort({ matchedAt: -1 })

    // Format matches to show the other user
    const formattedMatches = matches.map(match => {
      const isUserA = match.userA._id.toString() === req.user._id.toString()
      const otherUser = isUserA ? match.userB : match.userA
      
      return {
        id: match._id,
        user: otherUser,
        matchedAt: match.matchedAt,
        identityRevealed: match.identityRevealed,
        lastMessageAt: match.lastMessageAt
      }
    })

    res.json({
      success: true,
      data: { matches: formattedMatches }
    })
  } catch (error) {
    console.error('Get matches error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/matches/:matchId/reveal
// @desc    Request to reveal identity
// @access  Private
router.post('/:matchId/reveal', protect, async (req, res) => {
  try {
    const match = await Match.findById(req.params.matchId)

    if (!match) {
      return res.status(404).json({
        success: false,
        message: '匹配不存在'
      })
    }

    // Check if user is part of this match
    const isUserA = match.userA.toString() === req.user._id.toString()
    const isUserB = match.userB.toString() === req.user._id.toString()

    if (!isUserA && !isUserB) {
      return res.status(403).json({
        success: false,
        message: '无权操作'
      })
    }

    // Update reveal status
    if (isUserA) {
      match.revealedByA = true
    } else {
      match.revealedByB = true
    }

    // Check if both revealed
    const bothRevealed = match.checkIdentityReveal()
    await match.save()

    res.json({
      success: true,
      data: {
        bothRevealed,
        message: bothRevealed 
          ? '双方已同意暴露身份！' 
          : '申请已发送，等待对方确认'
      }
    })
  } catch (error) {
    console.error('Reveal identity error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

export default router

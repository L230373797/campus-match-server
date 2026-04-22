import express from 'express'
import Message from '../models/Message.js'
import Match from '../models/Match.js'
import { protect } from '../middleware/auth.js'
import { sendMessageValidation } from '../middleware/validation.js'

const router = express.Router()

// @route   GET /api/messages/:matchId
// @desc    Get messages for a match
// @access  Private
router.get('/:matchId', protect, async (req, res) => {
  try {
    const { matchId } = req.params
    const { page = 1, limit = 20 } = req.query

    // Verify user is part of this match
    const match = await Match.findById(matchId)
    if (!match) {
      return res.status(404).json({
        success: false,
        message: '匹配不存在'
      })
    }

    const isUserA = match.userA.toString() === req.user._id.toString()
    const isUserB = match.userB.toString() === req.user._id.toString()

    if (!isUserA && !isUserB) {
      return res.status(403).json({
        success: false,
        message: '无权查看此对话'
      })
    }

    // Get messages
    const messages = await Message.find({
      match: matchId,
      isDeleted: false
    })
    .populate('sender', 'nickname avatar')
    .sort({ createdAt: -1 })
    .limit(parseInt(limit))
    .skip((parseInt(page) - 1) * parseInt(limit))

    // Mark messages as read
    await Message.updateMany(
      {
        match: matchId,
        sender: { $ne: req.user._id },
        readAt: null
      },
      { readAt: new Date() }
    )

    res.json({
      success: true,
      data: {
        messages: messages.reverse(),
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: await Message.countDocuments({ match: matchId, isDeleted: false })
        }
      }
    })
  } catch (error) {
    console.error('Get messages error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   POST /api/messages/:matchId
// @desc    Send a message
// @access  Private
router.post('/:matchId', protect, sendMessageValidation, async (req, res) => {
  try {
    const { matchId } = req.params
    const { content, type = 'text' } = req.body

    // Verify user is part of this match
    const match = await Match.findById(matchId)
    if (!match) {
      return res.status(404).json({
        success: false,
        message: '匹配不存在'
      })
    }

    const isUserA = match.userA.toString() === req.user._id.toString()
    const isUserB = match.userB.toString() === req.user._id.toString()

    if (!isUserA && !isUserB) {
      return res.status(403).json({
        success: false,
        message: '无权发送消息'
      })
    }

    // Check if match is still active
    if (match.status !== 'matched') {
      return res.status(403).json({
        success: false,
        message: '匹配已失效'
      })
    }

    // Create message
    const message = await Message.create({
      match: matchId,
      sender: req.user._id,
      content,
      type
    })

    // Update match's last message time
    match.lastMessageAt = new Date()
    await match.save()

    // Populate sender info
    await message.populate('sender', 'nickname avatar')

    res.status(201).json({
      success: true,
      data: { message }
    })
  } catch (error) {
    console.error('Send message error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

// @route   DELETE /api/messages/:messageId
// @desc    Delete a message (soft delete)
// @access  Private
router.delete('/:messageId', protect, async (req, res) => {
  try {
    const message = await Message.findOne({
      _id: req.params.messageId,
      sender: req.user._id
    })

    if (!message) {
      return res.status(404).json({
        success: false,
        message: '消息不存在或无权删除'
      })
    }

    message.isDeleted = true
    await message.save()

    res.json({
      success: true,
      message: '消息已删除'
    })
  } catch (error) {
    console.error('Delete message error:', error)
    res.status(500).json({
      success: false,
      message: '服务器错误'
    })
  }
})

export default router

import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  // Reference to match
  match: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Match',
    required: true
  },
  
  // Sender
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Content
  content: {
    type: String,
    required: true,
    maxlength: 1000
  },
  
  // Message type
  type: {
    type: String,
    enum: ['text', 'image', 'gift'],
    default: 'text'
  },
  
  // Media URL (for images)
  mediaUrl: {
    type: String,
    default: null
  },
  
  // Read status
  readAt: {
    type: Date,
    default: null
  },
  
  // Soft delete
  isDeleted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
})

// Index for faster queries
messageSchema.index({ match: 1, createdAt: -1 })
messageSchema.index({ sender: 1 })

const Message = mongoose.model('Message', messageSchema)

export default Message

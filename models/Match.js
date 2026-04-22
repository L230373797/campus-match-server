import mongoose from 'mongoose'

const matchSchema = new mongoose.Schema({
  // Users in the match
  userA: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userB: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Like status
  likedByA: {
    type: Boolean,
    default: false
  },
  likedByB: {
    type: Boolean,
    default: false
  },
  
  // Match status
  status: {
    type: String,
    enum: ['pending', 'matched', 'rejected', 'unmatched'],
    default: 'pending'
  },
  
  // Identity reveal
  identityRevealed: {
    type: Boolean,
    default: false
  },
  revealedByA: {
    type: Boolean,
    default: false
  },
  revealedByB: {
    type: Boolean,
    default: false
  },
  
  // Timestamps
  matchedAt: {
    type: Date,
    default: null
  },
  lastMessageAt: {
    type: Date,
    default: null
  }
}, {
  timestamps: true
})

// Index for faster queries
matchSchema.index({ userA: 1, userB: 1 }, { unique: true })
matchSchema.index({ userA: 1, status: 1 })
matchSchema.index({ userB: 1, status: 1 })

// Check if both users liked each other
matchSchema.methods.checkMatch = function() {
  if (this.likedByA && this.likedByB) {
    this.status = 'matched'
    this.matchedAt = Date.now()
    return true
  }
  return false
}

// Check if both users want to reveal identity
matchSchema.methods.checkIdentityReveal = function() {
  if (this.revealedByA && this.revealedByB) {
    this.identityRevealed = true
    return true
  }
  return false
}

const Match = mongoose.model('Match', matchSchema)

export default Match

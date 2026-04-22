import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema({
  // Authentication
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  
  // School Verification
  studentId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  school: {
    type: String,
    required: true,
    trim: true
  },
  campusCardImage: {
    type: String,
    default: null
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  verificationBadge: {
    type: String,
    default: ''
  },
  verifiedAt: {
    type: Date,
    default: null
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationCode: {
    type: String,
    default: null
  },
  verificationCodeExpires: {
    type: Date,
    default: null
  },
  verificationRequestedAt: {
    type: Date,
    default: null
  },
  verificationRejectedAt: {
    type: Date,
    default: null
  },
  verificationNotes: {
    type: String,
    default: '',
    maxlength: 200
  },
  
  // Profile
  nickname: {
    type: String,
    required: true,
    maxlength: 20,
    trim: true
  },
  avatar: {
    type: String,
    default: null
  },
  grade: {
    type: String,
    required: true,
    trim: true
  },
  major: {
    type: String,
    required: true,
    trim: true
  },
  college: {
    type: String,
    default: '',
    trim: true
  },
  dormArea: {
    type: String,
    default: '',
    trim: true
  },
  campusZone: {
    type: String,
    default: '',
    trim: true
  },
  bio: {
    type: String,
    maxlength: 200,
    default: ''
  },
  tags: [{
    type: String,
    maxlength: 20
  }],
  sceneTags: [{
    type: String,
    maxlength: 20
  }],
  matchModes: [{
    type: String,
    enum: ['学习搭子', '干饭搭子', '兴趣搭子', '散步搭子', '运动搭子', '探店搭子']
  }],
  schedule: {
    type: String,
    maxlength: 300,
    default: ''
  },
  idealScene: {
    type: String,
    maxlength: 100,
    default: ''
  },
  relationshipGoal: {
    type: String,
    maxlength: 100,
    default: ''
  },
  allowAnonymousMatch: {
    type: Boolean,
    default: true
  },
  allowOfflineEvents: {
    type: Boolean,
    default: true
  },
  isAdmin: {
    type: Boolean,
    default: false
  },
  
  // Membership
  membership: {
    type: {
      type: String,
      enum: ['free', 'basic', 'premium'],
      default: 'free'
    },
    expiresAt: {
      type: Date,
      default: null
    }
  },
  
  // Stats
  stats: {
    matches: { type: Number, default: 0 },
    likes: { type: Number, default: 0 },
    views: { type: Number, default: 0 }
  },
  
  // Settings
  settings: {
    showOnlineStatus: { type: Boolean, default: true },
    allowMessagesFrom: { type: String, enum: ['matches', 'everyone'], default: 'matches' },
    sameSchoolOnly: { type: Boolean, default: true },
    sameCampusFirst: { type: Boolean, default: true },
    hideSensitiveInfo: { type: Boolean, default: true }
  },
  
  // Timestamps
  lastActiveAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
})

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next()
  
  try {
    const salt = await bcrypt.genSalt(10)
    this.password = await bcrypt.hash(this.password, salt)
    next()
  } catch (error) {
    next(error)
  }
})

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password)
}

// Update last active
userSchema.methods.updateLastActive = function() {
  return this.constructor.updateOne(
    { _id: this._id },
    { $set: { lastActiveAt: Date.now() } },
    { runValidators: false }
  )
}

const User = mongoose.model('User', userSchema)

export default User

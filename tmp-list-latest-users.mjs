import mongoose from 'mongoose'

await mongoose.connect('mongodb://localhost:27017/campus-match')
const db = mongoose.connection.db
const users = await db.collection('users')
  .find({}, { projection: { email: 1, nickname: 1, studentId: 1, isVerified: 1, verificationStatus: 1, createdAt: 1 } })
  .sort({ createdAt: -1 })
  .limit(12)
  .toArray()
console.log(JSON.stringify(users, null, 2))
await mongoose.disconnect()

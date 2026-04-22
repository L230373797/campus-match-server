import mongoose from 'mongoose'

const ids = process.argv.slice(2)
if (ids.length === 0) {
  console.error('NO_IDS')
  process.exit(1)
}

await mongoose.connect('mongodb://localhost:27017/campus-match')
const db = mongoose.connection.db
await db.collection('users').updateMany(
  { _id: { $in: ids.map((id) => new mongoose.Types.ObjectId(id)) } },
  { $set: { isVerified: true, verificationStatus: 'approved', verifiedAt: new Date() } }
)
console.log('VERIFIED_OK')
await mongoose.disconnect()

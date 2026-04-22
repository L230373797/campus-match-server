import mongoose from 'mongoose';
import User from './models/User.js';

await mongoose.connect('mongodb://localhost:27017/campus-match');

const query = {
  $or: [
    { email: { $regex: '(test|verify|review|pending|demo|profilecheck|logincheck)', $options: 'i' } },
    { nickname: { $regex: '(Áªµ÷|²âÊÔ|´ýÉó)', $options: 'i' } },
    { studentId: { $regex: '^S177|^2026' } }
  ]
};

const users = await User.find(query).select('email nickname studentId verificationStatus createdAt').lean();
console.log(JSON.stringify({ count: users.length, users }, null, 2));
await User.deleteMany(query);
console.log(JSON.stringify({ deleted: users.length }, null, 2));
await mongoose.disconnect();

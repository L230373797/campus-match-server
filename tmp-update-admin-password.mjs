import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from './models/User.js';

await mongoose.connect('mongodb://localhost:27017/campus-match');

const email = 'admin@school.edu.cn';
const newPassword = 'liang2017';
const user = await User.findOne({ email });

if (!user) {
  throw new Error('管理员账号不存在');
}

const salt = await bcrypt.genSalt(10);
user.password = await bcrypt.hash(newPassword, salt);
await user.save();

console.log(JSON.stringify({ email: user.email, passwordUpdated: true }, null, 2));
await mongoose.disconnect();

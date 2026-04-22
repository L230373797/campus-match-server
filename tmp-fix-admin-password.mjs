import mongoose from 'mongoose';
import User from './models/User.js';

await mongoose.connect('mongodb://localhost:27017/campus-match');

const email = 'admin@school.edu.cn';
const newPassword = 'liang2017';
const user = await User.findOne({ email });

if (!user) {
  throw new Error('管理员账号不存在');
}

user.password = newPassword;
await user.save();

console.log(JSON.stringify({ email: user.email, passwordResetWithModelHook: true }, null, 2));
await mongoose.disconnect();

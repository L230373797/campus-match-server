import mongoose from 'mongoose';
import User from './models/User.js';

await mongoose.connect('mongodb://localhost:27017/campus-match');

const email = 'admin@school.edu.cn';
let user = await User.findOne({ email });

if (!user) {
  user = await User.create({
    email,
    password: '123456',
    studentId: 'ADMIN001',
    school: '北京大学',
    nickname: '管理员',
    grade: '管理员',
    major: '系统管理',
    college: '平台运营',
    isVerified: true,
    verificationStatus: 'approved',
    verificationBadge: '管理员账号',
    isAdmin: true,
  });
} else {
  user.isAdmin = true;
  user.isVerified = true;
  user.verificationStatus = 'approved';
  user.verificationBadge = '管理员账号';
  await user.save();
}

console.log(JSON.stringify({ email: user.email, password: '123456', isAdmin: user.isAdmin }, null, 2));
await mongoose.disconnect();

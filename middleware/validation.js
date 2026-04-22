import { body, validationResult } from 'express-validator'

// Handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: '验证失败',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    })
  }
  next()
}

// Auth validations
export const registerValidation = [
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址')
    .matches(/\.edu\.cn$/)
    .withMessage('请使用学校邮箱'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('密码至少需要6个字符'),
  body('studentId')
    .notEmpty()
    .withMessage('学号不能为空'),
  body('school')
    .notEmpty()
    .withMessage('学校不能为空'),
  body('nickname')
    .notEmpty()
    .withMessage('昵称不能为空')
    .isLength({ max: 20 })
    .withMessage('昵称不能超过20个字符'),
  body('grade')
    .notEmpty()
    .withMessage('年级不能为空'),
  body('major')
    .notEmpty()
    .withMessage('专业不能为空'),
  body('college')
    .optional()
    .isLength({ max: 50 })
    .withMessage('学院信息不能超过50个字符'),
  body('campusCardImage')
    .optional()
    .isString()
    .withMessage('校园卡图片地址格式不正确'),
  handleValidationErrors
]

export const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('请输入有效的邮箱地址'),
  body('password')
    .notEmpty()
    .withMessage('密码不能为空'),
  handleValidationErrors
]

// Profile validations
export const updateProfileValidation = [
  body('nickname')
    .optional()
    .isLength({ max: 20 })
    .withMessage('昵称不能超过20个字符'),
  body('bio')
    .optional()
    .isLength({ max: 200 })
    .withMessage('简介不能超过200个字符'),
  body('tags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('标签最多10个'),
  body('sceneTags')
    .optional()
    .isArray({ max: 10 })
    .withMessage('校园场景标签最多10个'),
  body('matchModes')
    .optional()
    .isArray({ max: 3 })
    .withMessage('匹配模式最多3个'),
  body('schedule')
    .optional()
    .isLength({ max: 300 })
    .withMessage('课表或活动节奏不能超过300个字符'),
  body('idealScene')
    .optional()
    .isLength({ max: 100 })
    .withMessage('理想场景不能超过100个字符'),
  body('relationshipGoal')
    .optional()
    .isLength({ max: 100 })
    .withMessage('匹配期待不能超过100个字符'),
  handleValidationErrors
]

// Message validations
export const sendMessageValidation = [
  body('content')
    .notEmpty()
    .withMessage('消息内容不能为空')
    .isLength({ max: 1000 })
    .withMessage('消息内容不能超过1000个字符'),
  handleValidationErrors
]

const { body, validationResult } = require('express-validator');

// Validation outcome checker
exports.validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

// Specific validation schemas
exports.registerSchema = [
  body('name').notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('role').isIn(['Admin', 'Teacher', 'Student']).withMessage('Invalid role'),
];

exports.loginSchema = [
  body('email').isEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required'),
];

exports.markSchema = [
  body('student_id').isInt(),
  body('course_id').isInt(),
  body('marks').isFloat({ min: 0, max: 100 }),
  body('exam_type').notEmpty()
];

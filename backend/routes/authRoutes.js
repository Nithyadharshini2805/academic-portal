const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { validate, registerSchema, loginSchema } = require('../middleware/validator');

router.post('/register', registerSchema, validate, authController.register);
router.post('/login', loginSchema, validate, authController.login);

module.exports = router;

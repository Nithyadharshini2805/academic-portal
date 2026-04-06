const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken, checkRole('Teacher', 'Admin'));
router.get('/student/:id', reportController.generateStudentReportPDF);
router.get('/course/:id', reportController.generateCourseReportExcel);

module.exports = router;

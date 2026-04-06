const express = require('express');
const router = express.Router();
const teacherController = require('../controllers/teacherController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken, checkRole('Teacher'));

router.get('/courses', teacherController.getCourses);
router.get('/students', teacherController.getStudents);
router.get('/students-marks', teacherController.getStudentsWithMarks);
router.post('/add-marks', teacherController.addMarks);
router.post('/attendance', teacherController.markAttendance);
router.post('/add-assignment', teacherController.addAssignment);
router.get('/assignments', teacherController.getAssignments);
router.get('/grade-summary', teacherController.getGradeSummary);
router.get('/student-roster', teacherController.getStudentRoster);

module.exports = router;

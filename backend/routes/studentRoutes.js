const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken, checkRole('Student'));

router.get('/profile', studentController.getProfile);
router.get('/courses', studentController.getCourses);
router.get('/marks', studentController.getMarks);
router.get('/attendance', studentController.getAttendance);
router.get('/assignments', studentController.getAssignments);
router.get('/notifications', studentController.getNotifications);
router.put('/notifications/:id/read', studentController.markNotificationRead);
router.put('/notifications/read-all', studentController.markAllNotificationsRead);
router.get('/my-report', studentController.getMyReport);

module.exports = router;

const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const { verifyToken, checkRole } = require('../middleware/auth');

router.use(verifyToken, checkRole('Admin'));

router.get('/stats', adminController.getStats);
router.get('/users', adminController.getUsers);
router.post('/add-student', adminController.addStudent);
router.post('/add-teacher', adminController.addTeacher);
router.delete('/delete-user/:id', adminController.deleteUser);
router.put('/update-user/:id', adminController.updateUser);
router.post('/add-course', adminController.addCourse);
router.get('/courses', adminController.getCourses);
router.post('/enroll-student', adminController.enrollStudent);
router.get('/teachers', adminController.getTeachers);
router.get('/students-list', adminController.getStudentsList);

module.exports = router;
const pool = require('../config/db');
const bcrypt = require('bcryptjs');

// GET /api/admin/stats
exports.getStats = async (req, res, next) => {
  try {
    const [[{total_students}]] = await pool.query('SELECT COUNT(*) as total_students FROM Students');
    const [[{total_teachers}]] = await pool.query('SELECT COUNT(*) as total_teachers FROM Teachers');
    const [[{total_courses}]] = await pool.query('SELECT COUNT(*) as total_courses FROM Courses');
    res.json({ total_students, total_teachers, total_courses });
  } catch(e) { next(e); }
};

// POST /api/admin/add-student
exports.addStudent = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { name, email, password, department, year, hall_ticket, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
    const [existing] = await conn.query('SELECT id FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });
    const hash = await bcrypt.hash(password, 10);
    const [uRes] = await conn.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', [name, email, hash, 'Student']);
    await conn.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES (?,?,?,?,?)', 
      [uRes.insertId, department || 'General', year || new Date().getFullYear(), hall_ticket || '', phone || '']);
    await conn.commit();
    res.json({ message: 'Student created successfully' });
  } catch(e) { await conn.rollback(); next(e); } finally { conn.release(); }
};

// POST /api/admin/add-teacher
exports.addTeacher = async (req, res, next) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { name, email, password, subject } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Name, email and password are required' });
    const [existing] = await conn.query('SELECT id FROM Users WHERE email = ?', [email]);
    if (existing.length > 0) return res.status(400).json({ error: 'Email already exists' });
    const hash = await bcrypt.hash(password, 10);
    const [uRes] = await conn.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', [name, email, hash, 'Teacher']);
    await conn.query('INSERT INTO Teachers (user_id, subject) VALUES (?,?)', [uRes.insertId, subject || 'General']);
    await conn.commit();
    res.json({ message: 'Teacher created successfully' });
  } catch(e) { await conn.rollback(); next(e); } finally { conn.release(); }
};

// GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const [users] = await pool.query(`
      SELECT u.id, u.name, u.email, u.role, u.status, u.created_at,
        COALESCE(s.department, t.subject, '') as detail,
        COALESCE(s.hall_ticket, '') as hall_ticket
      FROM Users u
      LEFT JOIN Students s ON u.id = s.user_id
      LEFT JOIN Teachers t ON u.id = t.user_id
      ORDER BY u.created_at DESC
    `);
    res.json({ users });
  } catch(e) { next(e); }
};

// PUT /api/admin/update-user/:id
exports.updateUser = async (req, res, next) => {
  try {
    const { name, status } = req.body;
    await pool.query('UPDATE Users SET name = ?, status = ? WHERE id = ?', [name, status || 'Active', req.params.id]);
    res.json({ message: 'User updated successfully' });
  } catch(e) { next(e); }
};

// DELETE /api/admin/delete-user/:id
exports.deleteUser = async (req, res, next) => {
  try {
    await pool.query('DELETE FROM Users WHERE id = ?', [req.params.id]);
    res.json({ message: 'User deleted successfully' });
  } catch(e) { next(e); }
};

// POST /api/admin/add-course
exports.addCourse = async (req, res, next) => {
  try {
    const { course_name, teacher_id } = req.body;
    if (!course_name) return res.status(400).json({ error: 'Course name is required' });
    await pool.query('INSERT INTO Courses (course_name, teacher_id) VALUES (?,?)', [course_name, teacher_id || null]);
    res.json({ message: 'Course created successfully' });
  } catch(e) { next(e); }
};

// GET /api/admin/courses
exports.getCourses = async (req, res, next) => {
  try {
    const [courses] = await pool.query(`
      SELECT c.id, c.course_name, u.name as teacher_name, t.subject,
        COUNT(DISTINCT e.student_id) as student_count
      FROM Courses c
      LEFT JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Users u ON t.user_id = u.id
      LEFT JOIN Enrollments e ON c.id = e.course_id
      GROUP BY c.id
      ORDER BY c.id DESC
    `);
    res.json({ courses });
  } catch(e) { next(e); }
};

// POST /api/admin/enroll-student
exports.enrollStudent = async (req, res, next) => {
  try {
    const { student_id, course_id } = req.body;
    if (!student_id || !course_id) return res.status(400).json({ error: 'student_id and course_id are required' });
    await pool.query('INSERT IGNORE INTO Enrollments (student_id, course_id) VALUES (?,?)', [student_id, course_id]);
    res.json({ message: 'Student enrolled successfully' });
  } catch(e) { next(e); }
};

// GET /api/admin/teachers (for dropdowns)
exports.getTeachers = async (req, res, next) => {
  try {
    const [teachers] = await pool.query(`
      SELECT t.id, u.name, t.subject FROM Teachers t JOIN Users u ON t.user_id = u.id ORDER BY u.name
    `);
    res.json({ teachers });
  } catch(e) { next(e); }
};

// GET /api/admin/students-list (for enrollment dropdown)
exports.getStudentsList = async (req, res, next) => {
  try {
    const [students] = await pool.query(`
      SELECT s.id, u.name, s.hall_ticket, s.department FROM Students s JOIN Users u ON s.user_id = u.id ORDER BY u.name
    `);
    res.json({ students });
  } catch(e) { next(e); }
};

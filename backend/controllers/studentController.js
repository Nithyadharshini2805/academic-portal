const pool = require('../config/db');

// GET /api/student/profile
exports.getProfile = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT u.name, u.email, s.id as student_id, s.hall_ticket, s.department, s.year, s.phone 
      FROM Students s JOIN Users u ON s.user_id = u.id 
      WHERE u.id = $1
    `, [req.user.id]);
    // Normalize key to `student` so front-end code can map directly
    res.json({ student: result.rows[0] || {} });
  } catch(e) { next(e); }
};

// GET /api/student/courses
exports.getCourses = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT c.id, c.course_name, u.name as teacher_name, t.subject
      FROM Enrollments e
      JOIN Courses c ON e.course_id = c.id
      JOIN Students s ON e.student_id = s.id
      LEFT JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Users u ON t.user_id = u.id
      WHERE s.user_id = $1
      ORDER BY c.course_name
    `, [req.user.id]);
    res.json({ courses: result.rows });
  } catch(e) { next(e); }
};

// GET /api/student/marks
exports.getMarks = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT c.course_name, m.marks, m.exam_type, m.created_at
      FROM Marks m 
      JOIN Courses c ON m.course_id = c.id
      JOIN Students s ON m.student_id = s.id
      WHERE s.user_id = $1
      ORDER BY m.created_at DESC
    `, [req.user.id]);
    res.json({ marks: result.rows });
  } catch(e) { next(e); }
};

// GET /api/student/attendance
exports.getAttendance = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT c.course_name, c.id as course_id,
        COUNT(*) as total_days,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_days,
        ROUND(SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as percentage
      FROM Attendance a 
      JOIN Courses c ON a.course_id = c.id
      JOIN Students s ON a.student_id = s.id
      WHERE s.user_id = $1
      GROUP BY c.id, c.course_name
    `, [req.user.id]);

    // Front-end uses attendance_pct in dashboards; include it here and keep backwards compatibility
    const normalized = result.rows.map(item => ({
      ...item,
      attendance_pct: item.attendance_pct ?? item.percentage ?? 0,
    }));
    res.json({ attendance: normalized });
  } catch(e) { next(e); }
};

// GET /api/student/assignments
exports.getAssignments = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.title, a.description, a.due_date, a.created_at, c.course_name
      FROM Assignments a
      JOIN Courses c ON a.course_id = c.id
      JOIN Enrollments e ON e.course_id = c.id
      JOIN Students s ON e.student_id = s.id
      WHERE s.user_id = $1
      ORDER BY a.due_date ASC
    `, [req.user.id]);
    res.json({ assignments: result.rows });
  } catch(e) { next(e); }
};

// GET /api/student/notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT id, message, is_read, created_at
      FROM Notifications
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT 50
    `, [req.user.id]);
    res.json({ notifications: result.rows });
  } catch(e) { next(e); }
};

// PUT /api/student/notifications/:id/read
exports.markNotificationRead = async (req, res, next) => {
  try {
    await pool.query('UPDATE Notifications SET is_read = TRUE WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    res.json({ message: 'Notification marked as read' });
  } catch(e) { next(e); }
};

// PUT /api/student/notifications/read-all
exports.markAllNotificationsRead = async (req, res, next) => {
  try {
    await pool.query('UPDATE Notifications SET is_read = TRUE WHERE user_id = $1', [req.user.id]);
    res.json({ message: 'All notifications marked as read' });
  } catch(e) { next(e); }
};

// GET /api/student/my-report — student's own report data
exports.getMyReport = async (req, res, next) => {
  try {
    const studentRes = await pool.query(`
      SELECT s.id, u.name, u.email, s.hall_ticket, s.department, s.year, s.phone
      FROM Students s JOIN Users u ON s.user_id = u.id WHERE u.id = $1
    `, [req.user.id]);
    const student = studentRes.rows[0];
    if (!student) return res.status(404).json({ error: 'Student not found' });

    const marksRes = await pool.query(`
      SELECT c.course_name, m.marks, m.exam_type, m.created_at
      FROM Marks m JOIN Courses c ON m.course_id = c.id
      WHERE m.student_id = $1 ORDER BY m.created_at DESC
    `, [student.id]);

    const attRes = await pool.query(`
      SELECT c.course_name,
        COUNT(*) as total_days,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_days,
        ROUND(SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) * 100.0 / COUNT(*), 1) as percentage
      FROM Attendance a JOIN Courses c ON a.course_id = c.id
      WHERE a.student_id = $1 GROUP BY c.id, c.course_name
    `, [student.id]);

    const coursesRes = await pool.query(`
      SELECT c.course_name, u.name as teacher_name
      FROM Enrollments e
      JOIN Courses c ON e.course_id = c.id
      LEFT JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Users u ON t.user_id = u.id
      WHERE e.student_id = $1
    `, [student.id]);

    const marks = marksRes.rows;
    const attendance = attRes.rows;
    const courses = coursesRes.rows;

    const avgMarks = marks.length > 0
      ? (marks.reduce((s, m) => s + parseFloat(m.marks || 0), 0) / marks.length).toFixed(1) : 'N/A';
    const avgAtt = attendance.length > 0
      ? (attendance.reduce((s, a) => s + parseFloat(a.percentage || 0), 0) / attendance.length).toFixed(1) : 'N/A';

    res.json({ student, marks, attendance, courses, summary: { avgMarks, avgAtt } });
  } catch(e) { next(e); }
};

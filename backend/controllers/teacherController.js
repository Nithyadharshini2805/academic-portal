const pool = require('../config/db');
const { emitNotification } = require('../sockets');

// GET /api/teacher/courses
exports.getCourses = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT c.id, c.course_name, COUNT(DISTINCT e.student_id) as student_count
      FROM Courses c
      JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Enrollments e ON c.id = e.course_id
      WHERE t.user_id = $1
      GROUP BY c.id, c.course_name
    `, [req.user.id]);
    res.json({ courses: result.rows });
  } catch(e) { next(e); }
};

// GET /api/teacher/students
exports.getStudents = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT s.id, u.name, u.email, s.hall_ticket, s.department, c.course_name, c.id as course_id
      FROM Students s
      JOIN Users u ON s.user_id = u.id
      JOIN Enrollments e ON s.id = e.student_id
      JOIN Courses c ON e.course_id = c.id
      JOIN Teachers t ON c.teacher_id = t.id
      WHERE t.user_id = $1
      ORDER BY u.name
    `, [req.user.id]);
    res.json({ students: result.rows });
  } catch(e) { next(e); }
};

// GET /api/teacher/students-marks (with attendance stats inline)
exports.getStudentsWithMarks = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT s.id, u.name, s.hall_ticket, s.department,
        c.id as course_id, c.course_name,
        m.marks, m.exam_type,
        (SELECT COUNT(*) FROM Attendance a WHERE a.student_id=s.id AND a.course_id=c.id AND a.status='Present') as present_days,
        (SELECT COUNT(*) FROM Attendance a WHERE a.student_id=s.id AND a.course_id=c.id) as total_days
      FROM Students s
      JOIN Users u ON s.user_id = u.id
      JOIN Enrollments e ON s.id = e.student_id
      JOIN Courses c ON e.course_id = c.id
      JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Marks m ON m.student_id=s.id AND m.course_id=c.id
      WHERE t.user_id = $1
      ORDER BY u.name
    `, [req.user.id]);
    res.json({ students: result.rows });
  } catch(e) { next(e); }
};

// POST /api/teacher/add-marks  →  triggers real-time notification
exports.addMarks = async (req, res, next) => {
  try {
    const { student_id, course_id, marks, exam_type } = req.body;
    if (!student_id || !course_id || marks === undefined || !exam_type)
      return res.status(400).json({ error: 'All fields are required' });

    await pool.query(
      `INSERT INTO Marks (student_id, course_id, marks, exam_type) VALUES ($1,$2,$3,$4)
       ON CONFLICT (student_id, course_id, exam_type) DO UPDATE SET marks=EXCLUDED.marks`,
      [student_id, course_id, marks, exam_type]
    );

    // Notify the student in real time
    try {
      const studentRes = await pool.query(
        'SELECT s.user_id FROM Students s WHERE s.id = $1', [student_id]
      );
      const courseRes = await pool.query(
        'SELECT course_name FROM Courses WHERE id = $1', [course_id]
      );
      if (studentRes.rows[0] && courseRes.rows[0]) {
        emitNotification(studentRes.rows[0].user_id, `📊 Your ${exam_type} result for "${courseRes.rows[0].course_name}" has been updated: ${marks}%`);
      }
    } catch (_) { /* notification failure should not block response */ }

    res.json({ message: 'Marks updated successfully' });
  } catch(e) { next(e); }
};

// POST /api/teacher/attendance (single record)
exports.markAttendance = async (req, res, next) => {
  try {
    const { student_id, course_id, date, status } = req.body;
    if (!student_id || !course_id || !date || !status)
      return res.status(400).json({ error: 'All fields are required' });
    await pool.query(
      `INSERT INTO Attendance (student_id, course_id, date, status) VALUES ($1,$2,$3,$4)
       ON CONFLICT (student_id, course_id, date) DO UPDATE SET status=EXCLUDED.status`,
      [student_id, course_id, date, status]
    );
    res.json({ message: 'Attendance marked successfully' });
  } catch(e) { next(e); }
};

// POST /api/teacher/add-assignment
exports.addAssignment = async (req, res, next) => {
  try {
    const { course_id, title, description, due_date } = req.body;
    if (!course_id || !title) return res.status(400).json({ error: 'course_id and title are required' });

    const teacherRes = await pool.query('SELECT id FROM Teachers WHERE user_id = $1', [req.user.id]);
    if (teacherRes.rows.length === 0) return res.status(403).json({ error: 'Teacher profile not found' });
    const teacher = teacherRes.rows[0];

    await pool.query(
      'INSERT INTO Assignments (course_id, teacher_id, title, description, due_date) VALUES ($1,$2,$3,$4,$5)',
      [course_id, teacher.id, title, description || '', due_date || null]
    );

    // Notify enrolled students
    try {
      const enrolledRes = await pool.query(`
        SELECT s.user_id FROM Students s JOIN Enrollments e ON s.id=e.student_id WHERE e.course_id=$1
      `, [course_id]);
      const courseRes = await pool.query('SELECT course_name FROM Courses WHERE id=$1', [course_id]);
      enrolledRes.rows.forEach(s => {
        emitNotification(s.user_id, `📋 New assignment "${title}" added for "${courseRes.rows[0]?.course_name}". Due: ${due_date || 'No deadline'}`);
      });
    } catch(_) {}

    res.json({ message: 'Assignment created successfully' });
  } catch(e) { next(e); }
};

// GET /api/teacher/assignments
exports.getAssignments = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT a.id, a.title, a.description, a.due_date, a.created_at, c.course_name
      FROM Assignments a
      JOIN Courses c ON a.course_id = c.id
      JOIN Teachers t ON a.teacher_id = t.id
      WHERE t.user_id = $1
      ORDER BY a.created_at DESC
    `, [req.user.id]);
    res.json({ assignments: result.rows });
  } catch(e) { next(e); }
};

// GET /api/teacher/grade-summary — per-course grade distribution
exports.getGradeSummary = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT c.id as course_id, c.course_name,
        COUNT(DISTINCT m.student_id) as total_students,
        ROUND(AVG(m.marks), 1) as avg_marks,
        SUM(CASE WHEN m.marks >= 80 THEN 1 ELSE 0 END) as grade_a,
        SUM(CASE WHEN m.marks >= 60 AND m.marks < 80 THEN 1 ELSE 0 END) as grade_b,
        SUM(CASE WHEN m.marks >= 40 AND m.marks < 60 THEN 1 ELSE 0 END) as grade_c,
        SUM(CASE WHEN m.marks < 40 THEN 1 ELSE 0 END) as grade_fail,
        MAX(m.marks) as highest,
        MIN(m.marks) as lowest
      FROM Courses c
      JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Marks m ON m.course_id = c.id
      WHERE t.user_id = $1
      GROUP BY c.id, c.course_name
      ORDER BY c.course_name
    `, [req.user.id]);
    res.json({ summary: result.rows });
  } catch(e) { next(e); }
};

// GET /api/teacher/student-roster — full roster with attendance + marks + risk
exports.getStudentRoster = async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT s.id, u.name, u.email, s.hall_ticket, s.department, s.year, s.phone,
        c.id as course_id, c.course_name,
        ROUND(AVG(m.marks), 1) as avg_marks,
        (SELECT COUNT(*) FROM Attendance a WHERE a.student_id=s.id AND a.course_id=c.id AND a.status='Present') as present_days,
        (SELECT COUNT(*) FROM Attendance a WHERE a.student_id=s.id AND a.course_id=c.id) as total_days,
        ROUND(
          (SELECT SUM(CASE WHEN a2.status='Present' THEN 1 ELSE 0 END)*100.0/NULLIF(COUNT(a2.id),0)
           FROM Attendance a2 WHERE a2.student_id=s.id AND a2.course_id=c.id), 1
        ) as attendance_pct
      FROM Students s
      JOIN Users u ON s.user_id = u.id
      JOIN Enrollments e ON s.id = e.student_id
      JOIN Courses c ON e.course_id = c.id
      JOIN Teachers t ON c.teacher_id = t.id
      LEFT JOIN Marks m ON m.student_id = s.id AND m.course_id = c.id
      WHERE t.user_id = $1
      GROUP BY s.id, u.name, u.email, s.hall_ticket, s.department, s.year, s.phone, c.id, c.course_name
      ORDER BY u.name, c.course_name
    `, [req.user.id]);
    res.json({ roster: result.rows });
  } catch(e) { next(e); }
};

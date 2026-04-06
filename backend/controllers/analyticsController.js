const pool = require('../config/db');

// GET /api/analytics/kpi
exports.kpi = async (req, res, next) => {
  try {
    const [[marksRow]]   = await pool.query('SELECT AVG(marks) as avg_score FROM Marks');
    const [[stdRow]]     = await pool.query('SELECT COUNT(*) as count FROM Students');
    const [[attRow]]     = await pool.query(`
      SELECT AVG(pct) as avg_att FROM (
        SELECT student_id, course_id,
          ROUND(SUM(status='Present') * 100.0 / COUNT(*), 1) as pct
        FROM Attendance GROUP BY student_id, course_id
      ) t
    `);
    const [[assignRow]]  = await pool.query('SELECT COUNT(*) as total FROM Assignments');

    res.json({
      avg_score:       marksRow.avg_score  ? parseFloat(marksRow.avg_score).toFixed(1)  : 0,
      attendance:      attRow.avg_att      ? parseFloat(attRow.avg_att).toFixed(1)      : 0,
      active_students: stdRow.count,
      total_assignments: assignRow.total,
    });
  } catch(e) { next(e); }
};

// GET /api/analytics/performance  (admin-wide)
exports.performance = async (req, res, next) => {
  try {
    const [subPerf] = await pool.query(`
      SELECT c.course_name as name, ROUND(AVG(m.marks),1) as score
      FROM Marks m JOIN Courses c ON m.course_id = c.id
      GROUP BY c.id ORDER BY score DESC
    `);

    // Grade distribution
    const [grades] = await pool.query(`
      SELECT
        SUM(CASE WHEN marks >= 80 THEN 1 ELSE 0 END) as a_grade,
        SUM(CASE WHEN marks >= 60 AND marks < 80 THEN 1 ELSE 0 END) as b_grade,
        SUM(CASE WHEN marks >= 40 AND marks < 60 THEN 1 ELSE 0 END) as c_grade,
        SUM(CASE WHEN marks < 40 THEN 1 ELSE 0 END) as below
      FROM Marks
    `);

    const g = grades[0] || {};
    const grade_distribution = [
      { name: 'A (80-100%)', value: parseInt(g.a_grade)||0 },
      { name: 'B (60-79%)',  value: parseInt(g.b_grade)||0 },
      { name: 'C (40-59%)',  value: parseInt(g.c_grade)||0 },
      { name: 'Below 40%',  value: parseInt(g.below)||0 },
    ].filter(d => d.value > 0);

    // Leaderboard top 5 students
    const [leaderboard] = await pool.query(`
      SELECT u.name, s.hall_ticket,
        ROUND(AVG(m.marks), 1) as avg_marks,
        (SELECT COUNT(*) FROM Enrollments e2 WHERE e2.student_id = s.id) as course_count
      FROM Marks m
      JOIN Students s  ON m.student_id = s.id
      JOIN Users u     ON s.user_id = u.id
      GROUP BY s.id ORDER BY avg_marks DESC LIMIT 5
    `);

    res.json({
      subject_performance: subPerf,
      grade_distribution,
      leaderboard,
    });
  } catch(e) { next(e); }
};

// GET /api/analytics/leaderboard (public to admin+teacher)
exports.leaderboard = async (req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT u.name, s.hall_ticket, s.department,
        ROUND(AVG(m.marks), 1) as avg_marks,
        (SELECT ROUND(SUM(a.status='Present')*100.0/COUNT(*),1) FROM Attendance a WHERE a.student_id=s.id) as attendance_pct
      FROM Marks m
      JOIN Students s ON m.student_id = s.id
      JOIN Users u    ON s.user_id = u.id
      GROUP BY s.id
      HAVING avg_marks IS NOT NULL
      ORDER BY avg_marks DESC LIMIT 10
    `);
    res.json({ leaderboard: rows });
  } catch(e) { next(e); }
};

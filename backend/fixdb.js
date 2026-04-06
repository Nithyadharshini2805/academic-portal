const pool = require('./config/db');
const bcrypt = require('bcryptjs');

async function fixDatabase() {
  const lines = [];
  const log = (msg) => { lines.push(msg); console.log(msg); };

  try {
    const hash = await bcrypt.hash('password123', 10);
    log('Hash length: ' + hash.length);

    const [users] = await pool.query('SELECT id, name, email, role, LENGTH(password) as passLen FROM Users');
    log('User count: ' + users.length);
    users.forEach(u => log('  ' + u.role + ' | ' + u.email + ' | passLen:' + u.passLen));

    await pool.query('UPDATE Users SET password = ?', [hash]);
    log('Passwords updated');

    const [[{tc}]] = await pool.query('SELECT COUNT(*) as tc FROM Teachers');
    const [[{sc}]] = await pool.query('SELECT COUNT(*) as sc FROM Students');
    const [[{cc}]] = await pool.query('SELECT COUNT(*) as cc FROM Courses');
    log('Teachers: ' + tc + ' | Students: ' + sc + ' | Courses: ' + cc);

    if (tc < 3) {
      const h = await bcrypt.hash('password123', 10);
      const [t1] = await pool.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', ['Prof. Johnson', 'johnson@teacher.edu', h, 'Teacher']);
      await pool.query('INSERT INTO Teachers (user_id, subject) VALUES (?,?)', [t1.insertId, 'Physics']);
      const [t2] = await pool.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', ['Ms. Patel', 'patel@teacher.edu', h, 'Teacher']);
      await pool.query('INSERT INTO Teachers (user_id, subject) VALUES (?,?)', [t2.insertId, 'Chemistry']);
      log('Added 2 extra teachers');
    }

    if (sc < 4) {
      const h = await bcrypt.hash('password123', 10);
      const [s1] = await pool.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', ['Raj Kumar', 'raj@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES (?,?,?,?,?)', [s1.insertId, 'Computer Science', 2025, 'CS-2025-002', '555-0101']);
      const [s2] = await pool.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', ['Priya Nair', 'priya@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES (?,?,?,?,?)', [s2.insertId, 'Electronics', 2024, 'EC-2024-003', '555-0102']);
      const [s3] = await pool.query('INSERT INTO Users (name, email, password, role) VALUES (?,?,?,?)', ['Arjun Mehta', 'arjun@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES (?,?,?,?,?)', [s3.insertId, 'Mechanical', 2026, 'ME-2026-004', '555-0103']);
      log('Added 3 extra students');

      // Add sample marks for new students
      const [newStudents] = await pool.query('SELECT id FROM Students WHERE id > 1');
      for (const s of newStudents) {
        try {
          await pool.query('INSERT IGNORE INTO Marks (student_id, course_id, marks, exam_type) VALUES (?,?,?,?)', [s.id, 1, Math.floor(60 + Math.random()*35), 'Midterm']);
          await pool.query('INSERT IGNORE INTO Attendance (student_id, course_id, percentage) VALUES (?,?,?)', [s.id, 1, (70 + Math.random()*25).toFixed(1)]);
          await pool.query('INSERT IGNORE INTO Enrollments (student_id, course_id) VALUES (?,?)', [s.id, 1]);
        } catch(e) {}
      }
    }

    // Add more courses
    if (cc < 3) {
      const [teachers] = await pool.query('SELECT id FROM Teachers LIMIT 2');
      if (teachers[0]) await pool.query('INSERT IGNORE INTO Courses (course_name, teacher_id) VALUES (?,?)', ['Physics 101', teachers[0].id]);
      if (teachers[1]) await pool.query('INSERT IGNORE INTO Courses (course_name, teacher_id) VALUES (?,?)', ['Chemistry 101', teachers[1].id]);
      log('Added more courses');
    }

    const [testUser] = await pool.query('SELECT * FROM Users WHERE email = ?', ['admin@edulytix.edu']);
    if (testUser.length > 0) {
      const valid = await bcrypt.compare('password123', testUser[0].password);
      log('Admin login test: ' + (valid ? 'PASS' : 'FAIL'));
    }

    const [[{ftc}]] = await pool.query('SELECT COUNT(*) as ftc FROM Teachers');
    const [[{fsc}]] = await pool.query('SELECT COUNT(*) as fsc FROM Students');
    const [[{fcc}]] = await pool.query('SELECT COUNT(*) as fcc FROM Courses');
    log('FINAL => Teachers: ' + ftc + ' | Students: ' + fsc + ' | Courses: ' + fcc);

  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    pool.end();
  }
}
fixDatabase();

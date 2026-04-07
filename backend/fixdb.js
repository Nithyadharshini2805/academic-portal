const pool = require('./config/db');
const bcrypt = require('bcryptjs');

async function fixDatabase() {
  const lines = [];
  const log = (msg) => { lines.push(msg); console.log(msg); };

  try {
    const hash = await bcrypt.hash('password123', 10);
    log('Hash length: ' + hash.length);

    const usersRes = await pool.query('SELECT id, name, email, role, LENGTH(password) as passlen FROM Users');
    log('User count: ' + usersRes.rows.length);
    usersRes.rows.forEach(u => log('  ' + u.role + ' | ' + u.email + ' | passLen:' + u.passlen));

    await pool.query('UPDATE Users SET password = $1', [hash]);
    log('Passwords updated');

    const tcRes = await pool.query('SELECT COUNT(*) as tc FROM Teachers');
    const scRes = await pool.query('SELECT COUNT(*) as sc FROM Students');
    const ccRes = await pool.query('SELECT COUNT(*) as cc FROM Courses');
    log('Teachers: ' + tcRes.rows[0].tc + ' | Students: ' + scRes.rows[0].sc + ' | Courses: ' + ccRes.rows[0].cc);

    if (parseInt(tcRes.rows[0].tc) < 3) {
      const h = await bcrypt.hash('password123', 10);
      const t1 = await pool.query('INSERT INTO Users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id', ['Prof. Johnson', 'johnson@teacher.edu', h, 'Teacher']);
      await pool.query('INSERT INTO Teachers (user_id, subject) VALUES ($1,$2)', [t1.rows[0].id, 'Physics']);
      const t2 = await pool.query('INSERT INTO Users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id', ['Ms. Patel', 'patel@teacher.edu', h, 'Teacher']);
      await pool.query('INSERT INTO Teachers (user_id, subject) VALUES ($1,$2)', [t2.rows[0].id, 'Chemistry']);
      log('Added 2 extra teachers');
    }

    if (parseInt(scRes.rows[0].sc) < 4) {
      const h = await bcrypt.hash('password123', 10);
      const s1 = await pool.query('INSERT INTO Users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id', ['Raj Kumar', 'raj@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES ($1,$2,$3,$4,$5)', [s1.rows[0].id, 'Computer Science', 2025, 'CS-2025-002', '555-0101']);
      const s2 = await pool.query('INSERT INTO Users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id', ['Priya Nair', 'priya@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES ($1,$2,$3,$4,$5)', [s2.rows[0].id, 'Electronics', 2024, 'EC-2024-003', '555-0102']);
      const s3 = await pool.query('INSERT INTO Users (name, email, password, role) VALUES ($1,$2,$3,$4) RETURNING id', ['Arjun Mehta', 'arjun@student.edu', h, 'Student']);
      await pool.query('INSERT INTO Students (user_id, department, year, hall_ticket, phone) VALUES ($1,$2,$3,$4,$5)', [s3.rows[0].id, 'Mechanical', 2026, 'ME-2026-004', '555-0103']);
      log('Added 3 extra students');

      // Add sample marks for new students
      const newStudents = await pool.query('SELECT id FROM Students WHERE id > 1');
      for (const s of newStudents.rows) {
        try {
          await pool.query('INSERT INTO Marks (student_id, course_id, marks, exam_type) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING', [s.id, 1, Math.floor(60 + Math.random()*35), 'Midterm']);
          await pool.query('INSERT INTO Enrollments (student_id, course_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [s.id, 1]);
        } catch(e) {}
      }
    }

    // Add more courses
    if (parseInt(ccRes.rows[0].cc) < 3) {
      const teachers = await pool.query('SELECT id FROM Teachers LIMIT 2');
      if (teachers.rows[0]) await pool.query('INSERT INTO Courses (course_name, teacher_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', ['Physics 101', teachers.rows[0].id]);
      if (teachers.rows[1]) await pool.query('INSERT INTO Courses (course_name, teacher_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', ['Chemistry 101', teachers.rows[1].id]);
      log('Added more courses');
    }

    const testUser = await pool.query('SELECT * FROM Users WHERE email = $1', ['admin@edulytix.edu']);
    if (testUser.rows.length > 0) {
      const valid = await bcrypt.compare('password123', testUser.rows[0].password);
      log('Admin login test: ' + (valid ? 'PASS' : 'FAIL'));
    }

    const ftcRes = await pool.query('SELECT COUNT(*) as ftc FROM Teachers');
    const fscRes = await pool.query('SELECT COUNT(*) as fsc FROM Students');
    const fccRes = await pool.query('SELECT COUNT(*) as fcc FROM Courses');
    log('FINAL => Teachers: ' + ftcRes.rows[0].ftc + ' | Students: ' + fscRes.rows[0].fsc + ' | Courses: ' + fccRes.rows[0].fcc);

  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    pool.end();
  }
}
fixDatabase();

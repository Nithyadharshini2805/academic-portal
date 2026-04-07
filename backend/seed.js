const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const fs     = require('fs');
const path   = require('path');
require('dotenv').config();

async function seed() {
  const dbName = process.env.DB_NAME || 'edulytix';
  
  // 1. Connect to default 'postgres' database to create the target database if missing
  const initClient = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
    database: 'postgres',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  await initClient.connect();
  const dbCheck = await initClient.query(`SELECT 1 FROM pg_database WHERE datname='${dbName}'`);
  if (dbCheck.rows.length === 0) {
    console.log(`ℹ️ Database "${dbName}" not found. Creating it now...`);
    await initClient.query(`CREATE DATABASE "${dbName}"`);
  }
  await initClient.end();

  // 2. Now connect to the newly created database
  const client = new Client({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
    database: dbName,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
  });

  await client.connect();
  console.log(`✅ Connected to PostgreSQL database "${dbName}"`);

  // Reset schema
  const sql = fs.readFileSync(path.join(__dirname, 'models/schema.sql'), 'utf8');
  await client.query(sql);
  console.log('✅ Schema applied & DB reset');

  const hash = await bcrypt.hash('password123', 10);

  // ── USERS ────────────────────────────────────────────────────────
  await client.query(`INSERT INTO Users (id, name, email, password, role) VALUES
    (1,  'Admin User',       'admin@edulytix.edu',    $1, 'Admin'),
    (2,  'Dr. Smith',        'smith@teacher.edu',     $1, 'Teacher'),
    (3,  'Prof. Johnson',    'johnson@teacher.edu',   $1, 'Teacher'),
    (4,  'Ms. Patel',        'patel@teacher.edu',     $1, 'Teacher'),
    (5,  'Dr. Ramesh',       'ramesh@teacher.edu',    $1, 'Teacher'),
    (6,  'Emily Roberts',    'emily@student.edu',     $1, 'Student'),
    (7,  'Raj Kumar',        'raj@student.edu',       $1, 'Student'),
    (8,  'Priya Nair',       'priya@student.edu',     $1, 'Student'),
    (9,  'Arjun Mehta',      'arjun@student.edu',     $1, 'Student'),
    (10, 'Sneha Reddy',      'sneha@student.edu',     $1, 'Student'),
    (11, 'Vikram Singh',     'vikram@student.edu',    $1, 'Student'),
    (12, 'Ananya Sharma',    'ananya@student.edu',    $1, 'Student'),
    (13, 'Rohan Das',        'rohan@student.edu',     $1, 'Student'),
    (14, 'Kavya Iyer',       'kavya@student.edu',     $1, 'Student'),
    (15, 'Mohammed Ali',     'ali@student.edu',       $1, 'Student')
  `, [hash]);
  // Reset sequence to next value after manual IDs
  await client.query("SELECT setval('users_id_seq', (SELECT MAX(id) FROM Users))");
  console.log('✅ Users seeded (1 Admin, 4 Teachers, 10 Students)');

  // ── TEACHERS ─────────────────────────────────────────────────────
  await client.query(`INSERT INTO Teachers (id, user_id, subject) VALUES
    (1, 2, 'Mathematics'),
    (2, 3, 'Physics'),
    (3, 4, 'Chemistry'),
    (4, 5, 'Computer Science')
  `);
  await client.query("SELECT setval('teachers_id_seq', (SELECT MAX(id) FROM Teachers))");
  console.log('✅ Teachers seeded');

  // ── STUDENTS ─────────────────────────────────────────────────────
  await client.query(`INSERT INTO Students (id, user_id, department, year, hall_ticket, phone) VALUES
    (1,  6,  'Computer Science', 2026, 'CS-2026-001', '9876543210'),
    (2,  7,  'Computer Science', 2025, 'CS-2025-002', '9876543211'),
    (3,  8,  'Electronics',      2024, 'EC-2024-003', '9876543212'),
    (4,  9,  'Mechanical',       2026, 'ME-2026-004', '9876543213'),
    (5,  10, 'Computer Science', 2026, 'CS-2026-005', '9876543214'),
    (6,  11, 'Physics',          2025, 'PH-2025-006', '9876543215'),
    (7,  12, 'Computer Science', 2024, 'CS-2024-007', '9876543216'),
    (8,  13, 'Electronics',      2026, 'EC-2026-008', '9876543217'),
    (9,  14, 'Chemistry',        2025, 'CH-2025-009', '9876543218'),
    (10, 15, 'Mechanical',       2024, 'ME-2024-010', '9876543219')
  `);
  await client.query("SELECT setval('students_id_seq', (SELECT MAX(id) FROM Students))");
  console.log('✅ Students seeded');

  // ── COURSES ──────────────────────────────────────────────────────
  await client.query(`INSERT INTO Courses (id, course_name, teacher_id) VALUES
    (1, 'Mathematics 101',     1),
    (2, 'Physics 101',         2),
    (3, 'Chemistry 101',       3),
    (4, 'Data Structures',     4),
    (5, 'Advanced Mathematics',1),
    (6, 'Quantum Physics',     2)
  `);
  await client.query("SELECT setval('courses_id_seq', (SELECT MAX(id) FROM Courses))");
  console.log('✅ Courses seeded');

  // ── ENROLLMENTS ──────────────────────────────────────────────────
  await client.query(`INSERT INTO Enrollments (student_id, course_id) VALUES
    (1,1),(2,1),(3,1),(4,1),(5,1),(7,1),
    (2,2),(3,2),(6,2),(8,2),
    (3,3),(9,3),
    (1,4),(2,4),(5,4),(7,4),(8,4),
    (1,5),(4,5),(5,5),
    (6,6),(8,6)
  `);
  console.log('✅ Enrollments seeded');

  // ── MARKS ────────────────────────────────────────────────────────
  await client.query(`INSERT INTO Marks (student_id, course_id, marks, exam_type) VALUES
    (1,1,85,'Midterm'),(1,1,90,'Final'),(1,1,78,'Assignment'),
    (2,1,72,'Midterm'),(2,1,68,'Final'),
    (3,1,91,'Midterm'),(3,1,88,'Final'),
    (4,1,65,'Midterm'),(4,1,70,'Final'),
    (5,1,80,'Midterm'),(5,1,83,'Final'),
    (7,1,77,'Midterm'),
    (2,2,88,'Midterm'),(2,2,92,'Final'),
    (3,2,76,'Midterm'),(3,2,80,'Final'),
    (6,2,94,'Midterm'),(6,2,96,'Final'),
    (8,2,71,'Midterm'),
    (3,3,82,'Midterm'),(3,3,79,'Final'),
    (9,3,88,'Midterm'),
    (1,4,90,'Midterm'),(1,4,93,'Final'),
    (2,4,85,'Midterm'),
    (5,4,88,'Midterm'),(5,4,91,'Final'),
    (7,4,74,'Midterm'),
    (8,4,79,'Midterm'),
    (1,5,82,'Midterm'),
    (4,5,70,'Midterm'),
    (5,5,87,'Midterm'),(5,5,90,'Final')
  `);
  console.log('✅ Marks seeded');

  // ── ATTENDANCE ───────────────────────────────────────────────────
  const today = new Date();
  const attendanceCombos = [
    [1,1,0.9],[2,1,0.7],[3,1,0.85],[4,1,0.6],[5,1,0.95],[7,1,0.8],
    [2,2,0.9],[3,2,0.75],[6,2,1.0],[8,2,0.65],
    [3,3,0.88],[9,3,0.92],
    [1,4,0.95],[2,4,0.8],[5,4,0.9],[7,4,0.7],[8,4,0.75],
    [1,5,0.85],[4,5,0.65],[5,5,0.90],
    [6,6,1.0],[8,6,0.7],
  ];

  for (let dayOffset = 0; dayOffset < 14; dayOffset++) {
    const d = new Date(today);
    d.setDate(d.getDate() - dayOffset);
    // Skip weekends
    if (d.getDay() === 0 || d.getDay() === 6) continue;
    const dateStr = d.toISOString().split('T')[0];

    for (const [sid, cid, rate] of attendanceCombos) {
      const status = Math.random() < rate ? 'Present' : 'Absent';
      await client.query(
        'INSERT INTO Attendance (student_id, course_id, date, status) VALUES ($1,$2,$3,$4) ON CONFLICT DO NOTHING',
        [sid, cid, dateStr, status]
      );
    }
  }
  console.log('✅ Attendance seeded (14 days)');

  // ── ASSIGNMENTS ──────────────────────────────────────────────────
  const d7  = new Date(today); d7.setDate(d7.getDate() + 7);
  const d14 = new Date(today); d14.setDate(d14.getDate() + 14);
  const d3  = new Date(today); d3.setDate(d3.getDate() + 3);
  const d1  = new Date(today); d1.setDate(d1.getDate() - 1); // overdue
  const fmt  = d => d.toISOString().split('T')[0];

  await client.query(`INSERT INTO Assignments (course_id, teacher_id, title, description, due_date) VALUES
    (1, 1, 'Calculus Problem Set 1',      'Solve problems 1-20 from Chapter 3: Derivatives',    $1),
    (1, 1, 'Algebra Quiz Preparation',    'Review Chapters 1-5. Attempt practice test on p.88', $2),
    (1, 1, 'Integration Worksheet',       'Complete all exercises in the integration handout',   $3),
    (2, 2, 'Physics Lab Report',          'Write a 3-page report for the projectile experiment',  $1),
    (2, 2, 'Optics Assignment',           'Solve ten problems from the Chapter on Light',         $2),
    (3, 3, 'Periodic Table Worksheet',    'Complete exercises 1-40 on element properties',       $1),
    (3, 3, 'Chemical Bonding Notes',      'Prepare detailed notes on ionic and covalent bonds',  $3),
    (4, 4, 'Linked List Implementation',  'Implement Singly and Doubly Linked List in Python',   $1),
    (4, 4, 'Binary Tree Assignment',      'Implement BST with insert, delete and traversal',     $2),
    (5, 1, 'Advanced Integration',        'Solve the advanced integration problems in sheet B',   $3),
    (6, 2, 'Quantum Mechanics Intro',     'Summarize Chapters 1-3 of the textbook',              $2)
  `, [fmt(d7), fmt(d14), fmt(d3)]);
  console.log('✅ Assignments seeded');

  // ── NOTIFICATIONS ──────────────────────────────────────────────────
  await client.query(`INSERT INTO Notifications (user_id, message) VALUES
    (6,  '📊 Your Midterm result for Mathematics 101 has been updated: 85%'),
    (7,  '📋 New assignment: Calculus Problem Set 1 added for Mathematics 101'),
    (8,  '📊 Your Midterm result for Physics 101 has been updated: 76%'),
    (6,  '📋 New assignment: Linked List Implementation added for Data Structures'),
    (10, '⚠️ Low attendance warning: Mathematics 101 attendance is at 60%')
  `);
  console.log('✅ Notifications seeded');

  // ── VERIFICATION ─────────────────────────────────────────────────
  const sc = await client.query('SELECT COUNT(*) as c FROM Students');
  const tc = await client.query('SELECT COUNT(*) as c FROM Teachers');
  const cc = await client.query('SELECT COUNT(*) as c FROM Courses');
  const ac = await client.query('SELECT COUNT(*) as c FROM Assignments');
  const ec = await client.query('SELECT COUNT(*) as c FROM Enrollments');
  const mk = await client.query('SELECT COUNT(*) as c FROM Marks');

  console.log('\n═══════════════════════════════════════════════');
  console.log('📊 DATABASE SUMMARY');
  console.log('═══════════════════════════════════════════════');
  console.log(`  Students:    ${sc.rows[0].c}`);
  console.log(`  Teachers:    ${tc.rows[0].c}`);
  console.log(`  Courses:     ${cc.rows[0].c}`);
  console.log(`  Enrollments: ${ec.rows[0].c}`);
  console.log(`  Marks:       ${mk.rows[0].c}`);
  console.log(`  Assignments: ${ac.rows[0].c}`);
  console.log('\n📝 DEMO LOGIN CREDENTIALS (password: password123)');
  console.log('─────────────────────────────────────────');
  console.log('  🛡️  ADMIN   → admin@edulytix.edu');
  console.log('  👨‍🏫 TEACHER → smith@teacher.edu    (Mathematics)');
  console.log('  👩‍🏫 TEACHER → johnson@teacher.edu  (Physics)');
  console.log('  👩‍🏫 TEACHER → patel@teacher.edu    (Chemistry)');
  console.log('  👨‍🏫 TEACHER → ramesh@teacher.edu   (CS)');
  console.log('  🎓 STUDENT → emily@student.edu');
  console.log('  🎓 STUDENT → raj@student.edu');
  console.log('  🎓 STUDENT → priya@student.edu');
  console.log('  🎓 STUDENT → arjun@student.edu');
  console.log('  🎓 STUDENT → sneha@student.edu');
  console.log('═══════════════════════════════════════════════\n');

  await client.end();
}

async function seedDatabase() {
  try {
    await seed();
    console.log('✅ Seed completed from seedDatabase()');
  } catch (e) {
    console.error('❌ Seed error:', e.message);
    throw e;
  }
}

if (require.main === module) {
  seedDatabase().then(() => process.exit(0)).catch(() => process.exit(1));
}

module.exports = seedDatabase;

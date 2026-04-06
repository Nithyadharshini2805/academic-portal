const pool = require('../config/db');

// GET /api/reports/student/:id/pdf  (admin/teacher access)
exports.generateStudentReportPDF = async (req, res, next) => {
  try {
    const studentId = req.params.id;

    // Fetch student details
    const [[student]] = await pool.query(`
      SELECT u.name, u.email, s.hall_ticket, s.department, s.year, s.phone
      FROM Students s JOIN Users u ON s.user_id = u.id WHERE s.id = ?
    `, [studentId]);

    if (!student) return res.status(404).json({ error: 'Student not found' });

    // Fetch marks
    const [marks] = await pool.query(`
      SELECT c.course_name, m.marks, m.exam_type, m.created_at
      FROM Marks m JOIN Courses c ON m.course_id = c.id
      WHERE m.student_id = ? ORDER BY m.created_at DESC
    `, [studentId]);

    // Fetch attendance
    const [attendance] = await pool.query(`
      SELECT c.course_name,
        COUNT(*) as total_days,
        SUM(a.status = 'Present') as present_days,
        ROUND(SUM(a.status = 'Present') * 100.0 / COUNT(*), 1) as percentage
      FROM Attendance a JOIN Courses c ON a.course_id = c.id
      WHERE a.student_id = ? GROUP BY c.id
    `, [studentId]);

    // Build text report
    const avgMarks = marks.length > 0
      ? (marks.reduce((s, m) => s + parseFloat(m.marks || 0), 0) / marks.length).toFixed(1)
      : 'N/A';
    const avgAtt = attendance.length > 0
      ? (attendance.reduce((s, a) => s + parseFloat(a.percentage || 0), 0) / attendance.length).toFixed(1)
      : 'N/A';

    // Try PDFKit if available
    let PDFDocument;
    try { PDFDocument = require('pdfkit'); } catch (_) {}

    if (PDFDocument) {
      const doc = new PDFDocument({ margin: 50 });
      res.setHeader('Content-Disposition', `attachment; filename="report_${student.hall_ticket || studentId}.pdf"`);
      res.setHeader('Content-Type', 'application/pdf');
      doc.pipe(res);

      doc.fontSize(22).font('Helvetica-Bold').text('EduLytix Academic Report', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica').text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
      doc.moveDown();
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();

      // Student details
      doc.fontSize(16).font('Helvetica-Bold').text('Student Information');
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      doc.text(`Name:         ${student.name}`);
      doc.text(`Hall Ticket:  ${student.hall_ticket || 'N/A'}`);
      doc.text(`Department:   ${student.department || 'N/A'}`);
      doc.text(`Year:         ${student.year || 'N/A'}`);
      doc.text(`Email:        ${student.email}`);
      doc.moveDown();

      // Summary
      doc.moveTo(50, doc.y).lineTo(550, doc.y).stroke();
      doc.moveDown();
      doc.fontSize(16).font('Helvetica-Bold').text('Performance Summary');
      doc.moveDown(0.5);
      doc.fontSize(11).font('Helvetica');
      doc.text(`Average Score:      ${avgMarks}%`);
      doc.text(`Average Attendance: ${avgAtt}%`);
      doc.moveDown();

      // Marks table
      if (marks.length > 0) {
        doc.fontSize(14).font('Helvetica-Bold').text('Marks');
        doc.moveDown(0.5);
        marks.forEach(m => {
          doc.fontSize(10).font('Helvetica').text(`• ${m.course_name} — ${m.exam_type}: ${m.marks}%`);
        });
        doc.moveDown();
      }

      // Attendance table
      if (attendance.length > 0) {
        doc.fontSize(14).font('Helvetica-Bold').text('Attendance');
        doc.moveDown(0.5);
        attendance.forEach(a => {
          doc.fontSize(10).font('Helvetica').text(`• ${a.course_name}: ${a.present_days}/${a.total_days} days (${a.percentage}%)`);
        });
      }

      doc.end();
    } else {
      // Fallback: JSON
      res.json({ student, marks, attendance, summary: { avgMarks, avgAtt } });
    }
  } catch (e) { next(e); }
};

// GET /api/reports/course/:id/excel  (admin/teacher access)
exports.generateCourseReportExcel = async (req, res, next) => {
  try {
    const courseId = req.params.id;
    const [[course]] = await pool.query('SELECT course_name FROM Courses WHERE id = ?', [courseId]);
    const [students] = await pool.query(`
      SELECT u.name, s.hall_ticket,
        (SELECT AVG(m.marks) FROM Marks m WHERE m.student_id=s.id AND m.course_id=?) as avg_marks,
        (SELECT ROUND(SUM(a.status='Present')*100.0/COUNT(*),1) FROM Attendance a WHERE a.student_id=s.id AND a.course_id=?) as attendance_pct
      FROM Students s
      JOIN Users u ON s.user_id = u.id
      JOIN Enrollments e ON s.id = e.student_id
      WHERE e.course_id = ?
      ORDER BY u.name
    `, [courseId, courseId, courseId]);

    let ExcelJS;
    try { ExcelJS = require('exceljs'); } catch (_) {}

    if (ExcelJS) {
      const workbook = new ExcelJS.Workbook();
      const sheet    = workbook.addWorksheet(course?.course_name || 'Report');

      sheet.addRow(['#', 'Name', 'Hall Ticket', 'Avg Marks (%)', 'Attendance (%)']);
      sheet.getRow(1).font = { bold: true };

      students.forEach((s, i) => {
        sheet.addRow([
          i + 1,
          s.name,
          s.hall_ticket || '—',
          s.avg_marks ? parseFloat(s.avg_marks).toFixed(1) : '—',
          s.attendance_pct || '—',
        ]);
      });

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', `attachment; filename="course_${courseId}_report.xlsx"`);
      await workbook.xlsx.write(res);
      res.end();
    } else {
      res.json({ course: course?.course_name, students });
    }
  } catch (e) { next(e); }
};

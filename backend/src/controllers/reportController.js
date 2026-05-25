import PDFDocument from 'pdfkit';
import ExcelJS from 'exceljs';
import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import { getToday } from '../utils/dateHelpers.js';

export const exportPDF = async (req, res, next) => {
  try {
    const { date = getToday(), subject } = req.query;
    const filter = { date };
    if (subject) filter.subject = subject;

    const records = await Attendance.find(filter)
      .populate('studentId', 'name rollNo branch')
      .sort({ time: 1 });

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=attendance-${date}.pdf`);
    doc.pipe(res);

    doc.fontSize(22).text('SmartFace AI — Attendance Report', { align: 'center' });
    doc.moveDown();
    doc.fontSize(12).text(`Date: ${date}`);
    if (subject) doc.text(`Subject: ${subject}`);
    doc.text(`Total Records: ${records.length}`);
    doc.moveDown();

    records.forEach((r, i) => {
      const s = r.studentId;
      doc.fontSize(10).text(
        `${i + 1}. ${s?.name || 'Unknown'} | Roll: ${s?.rollNo || '-'} | ${r.time} | ${r.subject} | ${r.status}`
      );
    });

    doc.end();
  } catch (err) {
    next(err);
  }
};

export const exportExcel = async (req, res, next) => {
  try {
    const { date = getToday(), subject, month, year } = req.query;
    const filter = {};
    if (date && !month) filter.date = date;
    if (subject) filter.subject = subject;
    if (month && year) {
      const m = String(month).padStart(2, '0');
      filter.date = { $regex: `^${year}-${m}` };
    }

    const records = await Attendance.find(filter)
      .populate('studentId', 'name rollNo branch semester')
      .sort({ date: -1, time: 1 });

    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Attendance');

    sheet.columns = [
      { header: 'Date', key: 'date', width: 14 },
      { header: 'Time', key: 'time', width: 10 },
      { header: 'Name', key: 'name', width: 22 },
      { header: 'Roll No', key: 'rollNo', width: 14 },
      { header: 'Branch', key: 'branch', width: 14 },
      { header: 'Subject', key: 'subject', width: 16 },
      { header: 'Status', key: 'status', width: 10 },
    ];

    records.forEach((r) => {
      sheet.addRow({
        date: r.date,
        time: r.time,
        name: r.studentId?.name || '',
        rollNo: r.studentId?.rollNo || '',
        branch: r.studentId?.branch || '',
        subject: r.subject,
        status: r.status,
      });
    });

    sheet.getRow(1).font = { bold: true };

    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    res.setHeader('Content-Disposition', 'attachment; filename=attendance-report.xlsx');
    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
};

export const getMonthlyReport = async (req, res, next) => {
  try {
    const { month, year, subject } = req.query;
    const m = String(month || new Date().getMonth() + 1).padStart(2, '0');
    const y = year || new Date().getFullYear();
    const filter = { date: { $regex: `^${y}-${m}` } };
    if (subject) filter.subject = subject;

    const records = await Attendance.find(filter).populate('studentId', 'name rollNo branch');
    const students = await Student.find();
    const byStudent = {};

    students.forEach((s) => {
      byStudent[s._id] = { student: s, present: 0, total: 0 };
    });

    records.forEach((r) => {
      const id = r.studentId?._id?.toString();
      if (id && byStudent[id]) {
        byStudent[id].total++;
        if (r.status === 'present') byStudent[id].present++;
      }
    });

    const report = Object.values(byStudent).map((item) => ({
      ...item,
      percentage: item.total ? Math.round((item.present / item.total) * 100) : 0,
    }));

    res.json({ success: true, data: { month: m, year: y, report } });
  } catch (err) {
    next(err);
  }
};

import Attendance from '../models/Attendance.js';
import Student from '../models/Student.js';
import { getToday, getCurrentTime, formatTimeIST } from '../utils/dateHelpers.js';

const enrichAttendance = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  if (obj.markedAt) obj.time = formatTimeIST(obj.markedAt);
  return obj;
};

export const markAttendance = async (req, res, next) => {
  try {
    const { studentId, subject, status = 'present' } = req.body;
    const date = getToday();
    const time = getCurrentTime();

    const existing = await Attendance.findOne({ studentId, date, subject });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: 'Attendance already marked for today',
        data: existing,
      });
    }

    const markedAt = new Date();
    const attendance = await Attendance.create({
      studentId,
      date,
      time,
      markedAt,
      subject,
      status,
      markedBy: req.user?._id,
    });

    const populated = await Attendance.findById(attendance._id).populate(
      'studentId',
      'name rollNo branch image'
    );

    res.status(201).json({
      success: true,
      data: enrichAttendance(populated),
      message: 'Attendance marked',
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ success: false, message: 'Duplicate attendance' });
    }
    next(err);
  }
};

export const getAttendance = async (req, res, next) => {
  try {
    const { date, subject, studentId, month, year } = req.query;
    const filter = {};
    if (date) filter.date = date;
    if (subject) filter.subject = subject;
    if (studentId) filter.studentId = studentId;
    if (month && year) {
      const m = String(month).padStart(2, '0');
      filter.date = { $regex: `^${year}-${m}` };
    }

    const records = await Attendance.find(filter)
      .populate('studentId', 'name rollNo branch semester image')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: records.length,
      data: records.map((r) => enrichAttendance(r)),
    });
  } catch (err) {
    next(err);
  }
};

export const deleteAttendance = async (req, res, next) => {
  try {
    const record = await Attendance.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ success: false, message: 'Record not found' });
    res.json({ success: true, message: 'Attendance deleted' });
  } catch (err) {
    next(err);
  }
};

export const getDailyReport = async (req, res, next) => {
  try {
    const date = req.query.date || getToday();
    const subject = req.query.subject;

    const filter = { date };
    if (subject) filter.subject = subject;

    const present = await Attendance.find({ ...filter, status: 'present' }).populate(
      'studentId',
      'name rollNo branch image'
    );
    const totalStudents = await Student.countDocuments();
    const presentIds = new Set(present.map((p) => p.studentId?._id?.toString()));
    const allStudents = await Student.find();
    const absent = allStudents.filter((s) => !presentIds.has(s._id.toString()));

    res.json({
      success: true,
      data: {
        date,
        subject: subject || 'All',
        totalStudents,
        presentCount: present.length,
        absentCount: absent.length,
        percentage: totalStudents ? Math.round((present.length / totalStudents) * 100) : 0,
        present,
        absent: absent.map((s) => ({ student: s })),
      },
    });
  } catch (err) {
    next(err);
  }
};

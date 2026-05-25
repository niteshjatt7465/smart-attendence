import User from '../models/User.js';

export const getTeachers = async (_req, res, next) => {
  try {
    const teachers = await User.find({ role: 'teacher' }).select('-password');
    res.json({ success: true, data: teachers });
  } catch (err) {
    next(err);
  }
};

export const createTeacher = async (req, res, next) => {
  try {
    const teacher = await User.create({ ...req.body, role: 'teacher' });
    const { password, ...data } = teacher.toObject();
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
};

export const deleteTeacher = async (req, res, next) => {
  try {
    const teacher = await User.findOneAndDelete({ _id: req.params.id, role: 'teacher' });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher not found' });
    res.json({ success: true, message: 'Teacher removed' });
  } catch (err) {
    next(err);
  }
};

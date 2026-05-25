import Student from '../models/Student.js';

export const getStudents = async (req, res, next) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json({ success: true, count: students.length, data: students });
  } catch (err) {
    next(err);
  }
};

export const getStudent = async (req, res, next) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    const student = await Student.create(req.body);
    res.status(201).json({ success: true, data: student });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ success: false, message: 'Roll number already exists' });
    }
    next(err);
  }
};

export const updateStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student });
  } catch (err) {
    next(err);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, message: 'Student deleted' });
  } catch (err) {
    next(err);
  }
};

export const registerFace = async (req, res, next) => {
  try {
    const { descriptors, image } = req.body;
    if (!descriptors?.length) {
      return res.status(400).json({ success: false, message: 'Face descriptors required' });
    }
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      {
        faceDescriptors: descriptors,
        faceRegistered: true,
        ...(image && { image }),
      },
      { new: true }
    );
    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    res.json({ success: true, data: student, message: 'Face registered successfully' });
  } catch (err) {
    next(err);
  }
};

export const getFaceData = async (_req, res, next) => {
  try {
    const students = await Student.find({ faceRegistered: true }).select(
      'name rollNo branch faceDescriptors image'
    );
    res.json({ success: true, data: students });
  } catch (err) {
    next(err);
  }
};

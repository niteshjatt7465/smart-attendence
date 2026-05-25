import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const sendAuthResponse = (user, res, statusCode = 200) => {
  const token = signToken(user._id);
  res.status(statusCode).json({
    success: true,
    token,
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
  });
};

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email, role });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    sendAuthResponse(user, res);
  } catch (err) {
    next(err);
  }
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const user = await User.create({ name, email, password, role });
    sendAuthResponse(user, res, 201);
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    user: { id: req.user._id, name: req.user.name, email: req.user.email, role: req.user.role },
  });
};

export const seedAdmin = async (req, res, next) => {
  try {
    const count = await User.countDocuments();
    if (count > 0) {
      return res.status(400).json({ success: false, message: 'Users already exist' });
    }
    const admin = await User.create({
      name: 'System Admin',
      email: 'admin@smartface.ai',
      password: 'admin123',
      role: 'admin',
    });
    const teacher = await User.create({
      name: 'Demo Teacher',
      email: 'teacher@smartface.ai',
      password: 'teacher123',
      role: 'teacher',
    });
    res.status(201).json({
      success: true,
      message: 'Demo users created',
      users: [
        { email: admin.email, password: 'admin123', role: 'admin' },
        { email: teacher.email, password: 'teacher123', role: 'teacher' },
      ],
    });
  } catch (err) {
    next(err);
  }
};

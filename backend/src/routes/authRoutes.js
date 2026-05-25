import { Router } from 'express';
import { body } from 'express-validator';
import { login, register, getMe, seedAdmin } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').notEmpty(),
    body('role').isIn(['admin', 'teacher']),
  ],
  validate,
  login
);

router.post(
  '/register',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('role').isIn(['admin', 'teacher']),
  ],
  validate,
  register
);

router.get('/me', protect, getMe);
router.post('/seed', seedAdmin);

export default router;

import { Router } from 'express';
import { body } from 'express-validator';
import {
  markAttendance,
  getAttendance,
  deleteAttendance,
  getDailyReport,
} from '../controllers/attendanceController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/daily', getDailyReport);
router.get('/', getAttendance);

router.post(
  '/',
  [body('studentId').notEmpty(), body('subject').trim().notEmpty()],
  validate,
  markAttendance
);

router.delete('/:id', authorize('admin'), deleteAttendance);

export default router;

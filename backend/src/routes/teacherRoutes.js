import { Router } from 'express';
import { body } from 'express-validator';
import { getTeachers, createTeacher, deleteTeacher } from '../controllers/teacherController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/', getTeachers);
router.post(
  '/',
  [
    body('name').trim().notEmpty(),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  validate,
  createTeacher
);
router.delete('/:id', deleteTeacher);

export default router;

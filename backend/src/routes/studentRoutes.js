import { Router } from 'express';
import { body } from 'express-validator';
import {
  getStudents,
  getStudent,
  createStudent,
  updateStudent,
  deleteStudent,
  registerFace,
  getFaceData,
} from '../controllers/studentController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

router.use(protect);

router.get('/face-data', getFaceData);

router
  .route('/')
  .get(getStudents)
  .post(
    [
      body('name').trim().notEmpty(),
      body('rollNo').trim().notEmpty(),
      body('branch').trim().notEmpty(),
      body('semester').isInt({ min: 1, max: 8 }),
    ],
    validate,
    createStudent
  );

router
  .route('/:id')
  .get(getStudent)
  .put(updateStudent)
  .delete(deleteStudent);

router.post('/:id/face', registerFace);

export default router;

import { Router } from 'express';
import { exportPDF, exportExcel, getMonthlyReport } from '../controllers/reportController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.get('/monthly', getMonthlyReport);
router.get('/export/pdf', exportPDF);
router.get('/export/excel', exportExcel);

export default router;

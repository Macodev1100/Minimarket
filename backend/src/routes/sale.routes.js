import express from 'express';
import {
  createSale,
  getAllSales,
  getSaleById,
  cancelSale,
  getDailyReport,
} from '../controllers/sale.controller.js';
import { authMiddleware, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/', authMiddleware, createSale);
router.get('/', authMiddleware, getAllSales);
router.get('/daily-report', authMiddleware, getDailyReport);
router.get('/:id', authMiddleware, getSaleById);
router.patch('/:id/cancel', authMiddleware, adminOnly, cancelSale);

export default router;

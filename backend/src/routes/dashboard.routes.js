import express from 'express';
import {
  getDashboardKPIs,
  getTopProducts,
  getSalesChart,
  getCategoryStats,
} from '../controllers/dashboard.controller.js';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/kpis', authMiddleware, getDashboardKPIs);
router.get('/top-products', authMiddleware, getTopProducts);
router.get('/sales-chart', authMiddleware, getSalesChart);
router.get('/category-stats', authMiddleware, getCategoryStats);

export default router;

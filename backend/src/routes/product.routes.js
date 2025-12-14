import express from 'express';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getLowStockProducts,
  updateStock,
} from '../controllers/product.controller.js';
import { authMiddleware, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, getAllProducts);
router.get('/low-stock', authMiddleware, getLowStockProducts);
router.get('/:id', authMiddleware, getProductById);
router.post('/', authMiddleware, adminOnly, createProduct);
router.put('/:id', authMiddleware, adminOnly, updateProduct);
router.delete('/:id', authMiddleware, adminOnly, deleteProduct);
router.patch('/:id/stock', authMiddleware, adminOnly, updateStock);

export default router;

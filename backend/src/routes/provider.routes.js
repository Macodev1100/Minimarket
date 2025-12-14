import express from 'express';
import {
  getAllProviders,
  getProviderById,
  createProvider,
  updateProvider,
  deleteProvider,
} from '../controllers/provider.controller.js';
import { authMiddleware, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, getAllProviders);
router.get('/:id', authMiddleware, getProviderById);
router.post('/', authMiddleware, adminOnly, createProvider);
router.put('/:id', authMiddleware, adminOnly, updateProvider);
router.delete('/:id', authMiddleware, adminOnly, deleteProvider);

export default router;

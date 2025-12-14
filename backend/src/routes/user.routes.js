import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} from '../controllers/user.controller.js';
import { authMiddleware, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', authMiddleware, adminOnly, getAllUsers);
router.get('/:id', authMiddleware, adminOnly, getUserById);
router.put('/:id', authMiddleware, adminOnly, updateUser);
router.delete('/:id', authMiddleware, adminOnly, deleteUser);

export default router;

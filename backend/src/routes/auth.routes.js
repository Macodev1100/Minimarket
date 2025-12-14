import express from 'express';
import { login, register, getProfile } from '../controllers/auth.controller.js';
import { authMiddleware, adminOnly } from '../middleware/auth.middleware.js';

const router = express.Router();

router.post('/login', login);
router.post('/register', authMiddleware, adminOnly, register);
router.get('/profile', authMiddleware, getProfile);

export default router;

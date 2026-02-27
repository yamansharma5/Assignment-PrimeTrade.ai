import express from 'express';
const router = express.Router();
import authMiddleware from '../middlewares/auth.js';
import authorizeRoles from '../middlewares/roleMiddleware.js';
import { getProfile, adminDashboard } from '../controllers/authController.js';

// GET /api/user/profile — any logged-in user
router.get('/user/profile', authMiddleware, getProfile);

// GET /api/admin/dashboard — admin role only
router.get('/admin/dashboard', authMiddleware, authorizeRoles('admin'), adminDashboard);

export default router;
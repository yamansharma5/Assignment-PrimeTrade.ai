import express from 'express';
const router = express.Router();
import { register, login, logout } from '../controllers/authController.js';

// POST /api/auth/register — create a new user
router.post('/register', register);

// POST /api/auth/login — authenticate user
router.post('/login', login);

// POST /api/auth/logout — clear auth cookie
router.post('/logout', logout);

export default router;

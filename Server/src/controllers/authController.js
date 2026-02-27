import User from '../models/UserModel.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// POST /api/auth/register — creates a new user account
export const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'User already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = new User({ name, email, password: hashedPassword });
        await newUser.save();

        // Generate JWT and set it as an HTTP-only cookie
        const token = jwt.sign({ id: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        });

        return res.status(201).json({ success: true, message: 'User registered successfully' });
    } catch (error) {
        console.error('Register error:', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// POST /api/auth/login — authenticates user and returns JWT cookie
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ success: false, message: 'Invalid email or password' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({ success: true, message: 'Logged in successfully' });
    } catch (error) {
        console.error('Login error:', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// POST /api/auth/logout — clears the auth cookie
export const logout = (req, res) => {
    res.clearCookie('token', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    });
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
};

// GET /api/user/profile — returns the logged-in user's profile
export const getProfile = async (req, res) => {
    try {
        // req.user is set by authMiddleware (has no password field)
        return res.status(200).json({ success: true, user: req.user });
    } catch (error) {
        console.error('getProfile error:', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

// GET /api/admin/dashboard — returns admin dashboard data
export const adminDashboard = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        return res.status(200).json({
            success: true,
            message: 'Welcome to the admin dashboard',
            data: { totalUsers },
        });
    } catch (error) {
        console.error('adminDashboard error:', error.message);
        return res.status(500).json({ success: false, message: 'Internal Server Error' });
    }
};

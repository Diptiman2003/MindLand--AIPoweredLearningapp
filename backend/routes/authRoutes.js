import express from 'express';
import { body } from 'express-validator';
import {
    registerUser,
    login,
    getProfile,
    UpdateProfile,
    ChangePassword,
} from '../controllers/authController.js';
import protect from '../middleware/auth.js';

const router = express.Router();

const registerValidation = [
    body('name')
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters'),
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
];

const loginValidation = [
    body('email')
        .isEmail()
        .normalizeEmail()
        .withMessage('Please provide a valid email address'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Password must be at least 6 characters long'),
];

//public routes
router.post('/register', registerValidation, registerUser);
router.post('/login', loginValidation, login);

//protected routes
router.get('/profile', protect, getProfile);
router.put('/profile', protect, UpdateProfile);
router.put('/change-password', protect, ChangePassword);

export default router;
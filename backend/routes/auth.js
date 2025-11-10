const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const uploadImage = require('../middlewares/uploadImage');

// Permitir imagen en registro
router.post('/register', uploadImage.single('photo'), authController.register);
router.post('/resend-verification', authController.resendVerification);
router.get('/verify/:token', authController.verifyEmail);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

module.exports = router;

const express = require('express');
const { 
  sendOTP,
  verifyOTP,
  completeRegistration,
  resendOTP,
  login, 
  getProfile, 
  updateProfile,
  getOTPForTesting
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// OTP Registration Flow (3 bước)
router.post('/send-otp', sendOTP);                    // Bước 1: Gửi OTP
router.post('/verify-otp', verifyOTP);               // Bước 2: Xác thực OTP
router.post('/resend-otp', resendOTP);               // Gửi lại OTP
router.post('/complete-registration', completeRegistration); // Bước 3: Hoàn tất đăng ký

// Đăng nhập
router.post('/login', login);

// Debug endpoint (chỉ dùng cho development)
router.get('/debug/otp/:email', getOTPForTesting);

// Protected routes
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);

module.exports = router;
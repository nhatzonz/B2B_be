const express = require('express');
const passport = require('passport');
const { 
  register, 
  login, 
  getProfile, 
  updateProfile,
  googleCallback,
  facebookCallback 
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Đăng ký và đăng nhập
router.post('/register', register);
router.post('/login', login);

// OAuth routes
router.get('/auth/google', passport.authenticate('google', { 
  scope: ['profile', 'email'] 
}));

router.get('/auth/google/callback', 
  passport.authenticate('google', { session: false }),
  googleCallback
);

router.get('/auth/facebook', passport.authenticate('facebook', { 
  scope: ['email'] 
}));

router.get('/auth/facebook/callback',
  passport.authenticate('facebook', { session: false }),
  facebookCallback
);

// Protected routes
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);

module.exports = router;



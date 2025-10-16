const userService = require('../services/userService');

// Đăng ký tài khoản mới
async function register(req, res) {
  try {
    const { email, password, full_name, phone, role } = req.body;
    const result = await userService.registerUser({
      email,
      password,
      full_name,
      phone,
      role
    });
    return res.status(201).json(result);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Đăng nhập với email và password
async function login(req, res) {
  try {
    const { email, password } = req.body;
    const result = await userService.loginUser(email, password);
    return res.status(200).json(result);
  } catch (error) {
    const status = error.status || 500;
    return res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Lấy thông tin user hiện tại
async function getProfile(req, res) {
  try {
    const user = req.user; // Từ auth middleware
    return res.status(200).json({
      message: 'Lấy thông tin thành công',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        avatar_url: user.avatar_url,
        provider: user.provider
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// Cập nhật thông tin profile
async function updateProfile(req, res) {
  try {
    const { full_name, phone, address } = req.body;
    const user = req.user;
    
    // Cập nhật thông tin
    if (full_name) {
      user.full_name = full_name;
      // Normalize tên (helper function từ userService)
      user.full_name_normalized = full_name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D');
    }
    if (phone) user.phone = phone;
    if (address) user.address = address;
    
    await user.save();
    
    return res.status(200).json({
      message: 'Cập nhật thông tin thành công',
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        phone: user.phone,
        address: user.address,
        avatar_url: user.avatar_url
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// Callback cho Google OAuth
async function googleCallback(req, res) {
  try {
    const result = await userService.findOrCreateOAuthUser(req.user, 'google');
    // Redirect về frontend với token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/auth/callback?token=${result.token}&success=true`);
  } catch (error) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/auth/callback?error=${encodeURIComponent(error.message)}`);
  }
}

// Callback cho Facebook OAuth
async function facebookCallback(req, res) {
  try {
    const result = await userService.findOrCreateOAuthUser(req.user, 'facebook');
    // Redirect về frontend với token
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/auth/callback?token=${result.token}&success=true`);
  } catch (error) {
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    return res.redirect(`${frontendUrl}/auth/callback?error=${encodeURIComponent(error.message)}`);
  }
}

module.exports = {
  register,
  login,
  getProfile,
  updateProfile,
  googleCallback,
  facebookCallback
};



const userService = require('../services/userService');
const { Otp } = require('../models');

// Bước 1: Gửi OTP đăng ký
async function sendOTP(req, res) {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email và mật khẩu là bắt buộc' });
    }

    const result = await userService.sendRegistrationOTPCode(email, password);
    res.json(result);
  } catch (error) {
    console.error('Error in sendOTP:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Bước 2: Xác thực OTP
async function verifyOTP(req, res) {
  try {
    const { email, otp_code } = req.body;
    
    if (!email || !otp_code) {
      return res.status(400).json({ message: 'Email và mã OTP là bắt buộc' });
    }

    const result = await userService.verifyOTPCode(email, otp_code);
    res.json(result);
  } catch (error) {
    console.error('Error in verifyOTP:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Bước 3: Hoàn tất đăng ký
async function completeRegistration(req, res) {
  try {
    const { session_token, full_name, phone, address, role, shop_name, shop_description } = req.body;
    
    if (!session_token || !full_name || !phone) {
      if(!session_token) {
        return res.status(400).json({ message: 'Session token là bắt buộc' });
      }
      if(!full_name) {
        return res.status(400).json({ message: 'Họ tên là bắt buộc' });
      }
      if(!phone) {
        return res.status(400).json({ message: 'Số điện thoại là bắt buộc' });
      }
      return res.status(400).json({ message: 'Thiếu thông tin bắt buộc' });
    }

    const userData = { full_name, phone, address, role, shop_name, shop_description };
    const result = await userService.completeRegistration(userData, session_token);
    res.status(201).json(result);
  } catch (error) {
    console.error('Error in completeRegistration:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Gửi lại OTP
async function resendOTP(req, res) {
  try {
    const { email } = req.body;
    
    if (!email) {
      return res.status(400).json({ message: 'Email là bắt buộc' });
    }

    const result = await userService.resendRegistrationOTP(email);
    res.json(result);
  } catch (error) {
    console.error('Error in resendOTP:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Lỗi server' });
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
        address: user.address,
        banking_info: user.banking_info,
        avatar_url: user.avatar_url,
        provider: user.provider
      }
    });
  } catch (error) {
    return res.status(500).json({ message: 'Lỗi server' });
  }
}

// Cập nhật thông tin user
async function updateProfile(req, res) {
  try {
    const userId = req.user.id;
    const { full_name, phone, address, banking_info } = req.body;
    
    const result = await userService.updateUserProfile(userId, {
      full_name, phone, address, banking_info
    });
    
    res.json(result);
  } catch (error) {
    console.error('Error in updateProfile:', error);
    const status = error.status || 500;
    res.status(status).json({ message: error.message || 'Lỗi server' });
  }
}

// Debug endpoint để lấy OTP (chỉ dùng cho development)
async function getOTPForTesting(req, res) {
  try {
    const { email } = req.params;
    const otpRecord = await Otp.findOne({
      where: {
        email,
        type: 'registration',
        is_used: false
      },
      order: [['created_at', 'DESC']]
    });

    if (!otpRecord) {
      return res.status(404).json({ message: 'Không tìm thấy OTP' });
    }

    res.json({
      email: otpRecord.email,
      code: otpRecord.code,
      expires_at: otpRecord.expires_at,
      attempts: otpRecord.attempts,
      is_used: otpRecord.is_used,
      metadata: otpRecord.metadata
    });
  } catch (error) {
    console.error('Error getting OTP:', error);
    res.status(500).json({ message: 'Lỗi server' });
  }
}

module.exports = {
  sendOTP,
  verifyOTP,
  completeRegistration,
  resendOTP,
  login,
  getProfile,
  updateProfile,
  getOTPForTesting
};
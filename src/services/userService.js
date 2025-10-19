const bcrypt = require('bcryptjs');
const { User, Otp } = require('../models');
const {createShop} = require('./shopService');
const jwt = require('jsonwebtoken');
const { generateOTP, sendRegistrationOTP, sendRegistrationSuccessEmail } = require('./emailService');

// Helper function để tạo JWT token
function generateToken(user) {
  const payload = { 
    id: user.id, 
    email: user.email, 
    role: user.role,
    full_name: user.full_name 
  };
  const secret = process.env.JWT_SECRET || 'dev_secret_key_change_me';
  return jwt.sign(payload, secret, { expiresIn: '30d' });
}

// Helper function để normalize tên
function normalizeName(name) {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D');
}

// Bước 1: Gửi OTP cho đăng ký
async function sendRegistrationOTPCode(email, password) {
  if (!email || !password) {
    const error = new Error('Email và password là bắt buộc');
    error.status = 400;
    throw error;
  }

  // Kiểm tra email đã tồn tại chưa
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const error = new Error('Email đã được sử dụng');
    error.status = 409;
    throw error;
  }

  // Xóa OTP cũ nếu có
  await Otp.destroy({ 
    where: { 
      email, 
      type: 'registration',
      is_used: false 
    } 
  });

  // Tạo OTP mới
  const otpCode = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 phút

  // Lưu OTP với password hash trong metadata
  await Otp.create({
    email,
    code: otpCode,
    type: 'registration',
    expires_at: expiresAt,
    metadata: JSON.stringify({ 
      password_hash: await bcrypt.hash(password, 10),
      step: 'otp_verification'
    })
  });

  // Gửi email OTP
  await sendRegistrationOTP(email, otpCode);

  return {
    message: 'Mã xác thực đã được gửi đến email của bạn',
    email,
    expires_in: 600 // 10 phút
  };
}

// Gửi lại OTP
async function resendRegistrationOTP(email) {
  if (!email) {
    const error = new Error('Email là bắt buộc');
    error.status = 400;
    throw error;
  }

  // Tìm OTP record hiện tại
  const existingOtp = await Otp.findOne({
    where: {
      email,
      type: 'registration',
      is_used: false
    },
    order: [['created_at', 'DESC']]
  });

  if (!existingOtp) {
    const error = new Error('Không tìm thấy yêu cầu OTP. Vui lòng bắt đầu lại quá trình đăng ký');
    error.status = 404;
    throw error;
  }

  // Kiểm tra thời gian hết hạn
  if (new Date() > existingOtp.expires_at) {
    const error = new Error('OTP đã hết hạn. Vui lòng bắt đầu lại quá trình đăng ký');
    error.status = 400;
    throw error;
  }

  // Tạo OTP mới
  const otpCode = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  // Cập nhật OTP record
  await existingOtp.update({
    code: otpCode,
    expires_at: expiresAt,
    attempts: 0
  });

  // Gửi email OTP mới
  await sendRegistrationOTP(email, otpCode);

  return {
    message: 'Mã xác thực mới đã được gửi đến email của bạn',
    email,
    expires_in: 600
  };
}

// Bước 2: Xác thực OTP
async function verifyOTPCode(email, otp_code) {
  if (!email || !otp_code) {
    const error = new Error('Email và mã OTP là bắt buộc');
    error.status = 400;
    throw error;
  }

  // Tìm OTP record
  const otpRecord = await Otp.findOne({
    where: {
      email,
      type: 'registration',
      is_used: false
    },
    order: [['created_at', 'DESC']]
  });

  if (!otpRecord) {
    const error = new Error('Không tìm thấy mã OTP. Vui lòng bắt đầu lại quá trình đăng ký');
    error.status = 404;
    throw error;
  }

  // Kiểm tra thời gian hết hạn
  if (new Date() > otpRecord.expires_at) {
    const error = new Error('Mã OTP đã hết hạn. Vui lòng yêu cầu mã mới');
    error.status = 400;
    throw error;
  }

  // Kiểm tra số lần thử
  if (otpRecord.attempts >= 3) {
    const error = new Error('Đã nhập sai mã OTP quá nhiều lần. Vui lòng yêu cầu mã mới');
    error.status = 400;
    throw error;
  }

  // Kiểm tra mã OTP
  if (otpRecord.code !== otp_code) {
    await otpRecord.increment('attempts');
    const error = new Error('Mã OTP không đúng');
    error.status = 400;
    throw error;
  }

  // Tạo session token để bước tiếp theo
  const sessionToken = jwt.sign(
    { 
      email, 
      otp_id: otpRecord.id, 
      step: 'otp_verified' 
    },
    process.env.JWT_SECRET || 'dev_secret_key_change_me',
    { expiresIn: '15m' }
  );

  return {
    message: 'Mã OTP hợp lệ. Vui lòng nhập thông tin để hoàn tất đăng ký',
    email,
    session_token: sessionToken
  };
}

// Bước 3: Hoàn tất đăng ký
async function completeRegistration(userData, sessionToken) {
  const { full_name, phone, address, role = 'customer', shop_name, shop_description } = userData;

  if (!full_name || !phone) {
    const error = new Error('Họ tên và số điện thoại là bắt buộc');
    error.status = 400;
    throw error;
  }

  // Xác thực session token
  let decoded;
  try {
    decoded = jwt.verify(sessionToken, process.env.JWT_SECRET || 'dev_secret_key_change_me');
  } catch (error) {
    const err = new Error('Session không hợp lệ hoặc đã hết hạn');
    err.status = 401;
    throw err;
  }

  if (decoded.step !== 'otp_verified') {
    const error = new Error('Session không hợp lệ');
    error.status = 401;
    throw error;
  }

  // Lấy OTP record
  const otpRecord = await Otp.findByPk(decoded.otp_id);
  if (!otpRecord || otpRecord.is_used) {
    const error = new Error('OTP không hợp lệ hoặc đã được sử dụng');
    error.status = 400;
    throw error;
  }

  // Lấy password hash từ metadata
  let metadata = otpRecord.metadata || {};
  if (typeof metadata === 'string') {
    try {
      metadata = JSON.parse(metadata);
    } catch (error) {
      console.error('Error parsing metadata:', error);
      metadata = {};
    }
  }

  const password_hash = metadata.password_hash;
  if (!password_hash) {
    const error = new Error('Thông tin đăng ký không hợp lệ');
    error.status = 400;
    throw error;
  }

  // Tạo user mới
  const user = await User.create({
    email: decoded.email,
    password_hash: password_hash,
    full_name: full_name,
    full_name_normalized: normalizeName(full_name),
    phone: phone,
    address: address,
    role: role,
    provider: 'local'
  });
  let shopResult = null;
  if(user.role === 'supplier') {
     shopResult = await createShop(user.id, shop_name || user.full_name, shop_description);
  }

  // Đánh dấu OTP đã sử dụng
  await otpRecord.update({ is_used: true });

  // Gửi email chào mừng
  await sendRegistrationSuccessEmail(decoded.email, full_name);

  const token = generateToken(user);
  
  return {
    message: 'Đăng ký thành công',
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      address: user.address,
      banking_info: user.banking_info
    },
    shop: shopResult ? shopResult.data : null,
    token
  };
}

// Đăng nhập với email và password
async function loginUser(email, password) {
  if (!email || !password) {
    const error = new Error('Email và password là bắt buộc');
    error.status = 400;
    throw error;
  }

  // Tìm user
  const user = await User.findOne({ where: { email, provider: 'local' } });
  if (!user) {
    const error = new Error('Email hoặc mật khẩu không đúng');
    error.status = 401;
    throw error;
  }

  // Kiểm tra trạng thái user
  if (user.isDeleted || user.status === 'disabled') {
    const error = new Error('Tài khoản đã bị vô hiệu hóa');
    error.status = 401;
    throw error;
  }

  // Kiểm tra password
  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    const error = new Error('Email hoặc mật khẩu không đúng');
    error.status = 401;
    throw error;
  }

  const token = generateToken(user);
  
  return {
    message: 'Đăng nhập thành công',
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      address: user.address,
      banking_info: user.banking_info,
      avatar_url: user.avatar_url
    },
    token
  };
}

// Cập nhật thông tin user
async function updateUserProfile(userId, updateData) {
  const { full_name, phone, address, banking_info } = updateData;
  
  const user = await User.findByPk(userId);
  if (!user) {
    const error = new Error('Không tìm thấy user');
    error.status = 404;
    throw error;
  }

  // Cập nhật thông tin
  if (full_name) user.full_name = full_name;
  if (phone) user.phone = phone;
  if (address !== undefined) user.address = address;
  if (banking_info !== undefined) user.banking_info = banking_info;

  if (full_name) {
    user.full_name_normalized = normalizeName(full_name);
  }

  await user.save();

  return {
    message: 'Cập nhật thông tin thành công',
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      phone: user.phone,
      address: user.address,
      banking_info: user.banking_info
    }
  };
}

// Lấy thông tin user từ token
async function getUserFromToken(token) {
  try {
    const secret = process.env.JWT_SECRET || 'dev_secret_key_change_me';
    const decoded = jwt.verify(token, secret);
    
    const user = await User.findByPk(decoded.id);
    if (!user || user.isDeleted || user.status === 'disabled') {
      return null;
    }
    
    return user;
  } catch (error) {
    return null;
  }
}

module.exports = {
  sendRegistrationOTPCode,
  resendRegistrationOTP,
  verifyOTPCode,
  completeRegistration,
  loginUser,
  updateUserProfile,
  getUserFromToken,
  generateToken
};
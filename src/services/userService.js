const bcrypt = require('bcryptjs');
const { User } = require('../models');
const jwt = require('jsonwebtoken');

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

// Đăng ký user với email và password
async function registerUser(userData) {
  const { email, password, full_name, phone, role = 'customer' } = userData;
  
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

  // Hash password
  const password_hash = await bcrypt.hash(password, 10);
  
  // Tạo user mới
  const user = await User.create({
    email,
    password_hash,
    full_name,
    full_name_normalized: full_name ? normalizeName(full_name) : null,
    phone,
    role,
    provider: 'local'
  });

  const token = generateToken(user);
  
  return {
    message: 'Đăng ký thành công',
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role
    },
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

  const user = await User.findOne({ 
    where: { 
      email,
      provider: 'local',
      isDeleted: false 
    } 
  });
  
  if (!user) {
    const error = new Error('Email hoặc password không đúng');
    error.status = 401;
    throw error;
  }

  if (user.status === 'disabled') {
    const error = new Error('Tài khoản đã bị khóa');
    error.status = 403;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordValid) {
    const error = new Error('Email hoặc password không đúng');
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
      avatar_url: user.avatar_url
    },
    token
  };
}

// Tìm hoặc tạo user từ OAuth (Google/Facebook)
async function findOrCreateOAuthUser(profile, provider) {
  const { id: provider_id, emails, displayName, photos } = profile;
  const email = emails && emails[0] ? emails[0].value : null;
  
  if (!email) {
    const error = new Error('Không thể lấy email từ tài khoản OAuth');
    error.status = 400;
    throw error;
  }

  // Tìm user theo provider_id hoặc email
  const { Op } = require('sequelize');
  let user = await User.findOne({
    where: {
      [Op.or]: [
        { provider_id, provider },
        { email, provider }
      ]
    }
  });

  if (user) {
    // Cập nhật thông tin nếu cần
    if (!user.provider_id) {
      user.provider_id = provider_id;
      user.provider = provider;
      await user.save();
    }
  } else {
    // Tạo user mới
    user = await User.create({
      email,
      provider_id,
      provider,
      full_name: displayName,
      full_name_normalized: displayName ? normalizeName(displayName) : null,
      avatar_url: photos && photos[0] ? photos[0].value : null,
      role: 'customer'
    });
  }

  const token = generateToken(user);
  
  return {
    message: 'Đăng nhập thành công',
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      avatar_url: user.avatar_url
    },
    token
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
  registerUser,
  loginUser,
  findOrCreateOAuthUser,
  getUserFromToken,
  generateToken
};



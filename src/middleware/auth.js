const jwt = require('jsonwebtoken');
const { User } = require('../models');

const auth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    
    if (!token) {
      return res.status(401).json({ message: 'Thiếu token' });
    }

    const secret = process.env.JWT_SECRET || 'dev_secret_key_change_me';
    const decoded = jwt.verify(token, secret);
    
    // Lấy thông tin user từ database
    const user = await User.findByPk(decoded.id);
    
    if (!user || user.isDeleted || user.status === 'disabled') {
      return res.status(401).json({ message: 'Token không hợp lệ hoặc tài khoản đã bị khóa' });
    }

    req.user = user;
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Token không hợp lệ' });
  }
};

// Middleware kiểm tra role
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Chưa đăng nhập' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Không có quyền truy cập' });
    }

    next();
  };
};

// Middleware kiểm tra admin
const requireAdmin = requireRole(['admin']);

// Middleware kiểm tra supplier
const requireSupplier = requireRole(['admin', 'supplier']);

// Middleware kiểm tra customer
const requireCustomer = requireRole(['admin', 'supplier', 'customer']);

module.exports = {
  auth,
  requireRole,
  requireAdmin,
  requireSupplier,
  requireCustomer
};



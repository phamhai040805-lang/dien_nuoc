const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ── Verify JWT from cookie ──
exports.protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      req.flash && req.flash('error', 'Vui lòng đăng nhập để tiếp tục.');
      return res.redirect('/auth/login');
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');
    if (!req.user) return res.redirect('/auth/login');
    next();
  } catch {
    res.clearCookie('token');
    res.redirect('/auth/login');
  }
};

// ── Admin only ──
exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).render('error', {
      title: 'Từ chối truy cập',
      message: 'Bạn không có quyền truy cập trang này.',
      layout: 'layouts/main'
    });
  }
  next();
};

// ── Optional auth (attach user if logged in, don't block) ──
exports.optionalAuth = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
    }
  } catch { /* ignore */ }
  next();
};

// ── Send JWT cookie ──
exports.sendToken = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
  });
  return token;
};

// ── Inject user into all EJS views ──
exports.injectUser = (req, res, next) => {
  res.locals.currentUser = req.user || null;
  res.locals.isAdmin     = req.user?.role === 'admin';
  next();
};

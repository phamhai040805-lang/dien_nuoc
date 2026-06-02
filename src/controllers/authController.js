const User              = require('../models/User');
const { sendToken }     = require('../middleware/auth');

// GET /auth/login
exports.loginPage = (req, res) => res.render('auth/login', { title: 'Đăng nhập', layout: 'layouts/auth' });

// GET /auth/register
exports.registerPage = (req, res) => res.render('auth/register', { title: 'Đăng ký', layout: 'layouts/auth' });

// GET /auth/forgot-password
exports.forgotPage = (req, res) => res.render('auth/forgot-password', { title: 'Quên mật khẩu', layout: 'layouts/auth' });

// GET /auth/reset-password
exports.resetPage = (req, res) => res.render('auth/reset-password', { title: 'Đặt lại mật khẩu', layout: 'layouts/auth' });

// GET /auth/verify-email
exports.verifyPage = (req, res) => res.render('auth/verify-email', { title: 'Xác thực Email', layout: 'layouts/auth', email: req.query.email || '' });

// POST /auth/register
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password)
      return res.render('auth/register', { title: 'Đăng ký', layout: 'layouts/auth', error: 'Vui lòng điền đầy đủ thông tin.' });

    const exists = await User.findOne({ email });
    if (exists)
      return res.render('auth/register', { title: 'Đăng ký', layout: 'layouts/auth', error: 'Email này đã được đăng ký.' });

    const user = await User.create({ name, email, password, phone: phone || '' });
    sendToken(user, 201, res);
    res.redirect('/auth/verify-email?email=' + encodeURIComponent(email));
  } catch (err) {
    res.render('auth/register', { title: 'Đăng ký', layout: 'layouts/auth', error: err.message });
  }
};

// POST /auth/login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.render('auth/login', { title: 'Đăng nhập', layout: 'layouts/auth', error: 'Vui lòng nhập email và mật khẩu.' });

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.render('auth/login', { title: 'Đăng nhập', layout: 'layouts/auth', error: 'Email hoặc mật khẩu không đúng.' });

    sendToken(user, 200, res);
    const redirect = req.query.redirect || (user.role === 'admin' ? '/admin' : '/');
    res.redirect(redirect);
  } catch (err) {
    res.render('auth/login', { title: 'Đăng nhập', layout: 'layouts/auth', error: err.message });
  }
};

// GET /auth/logout
exports.logout = (req, res) => {
  res.clearCookie('token');
  res.redirect('/auth/login');
};

// POST /auth/forgot-password (demo)
exports.forgotPassword = (req, res) => {
  const { email } = req.body;
  res.render('auth/forgot-password', {
    title: 'Quên mật khẩu', layout: 'layouts/auth',
    success: `Đã gửi link đặt lại mật khẩu đến ${email}. Kiểm tra hộp thư của bạn.`,
    sentEmail: email
  });
};

// POST /auth/reset-password (demo)
exports.resetPassword = (req, res) => {
  const { password, password2 } = req.body;
  if (password !== password2)
    return res.render('auth/reset-password', { title: 'Đặt lại mật khẩu', layout: 'layouts/auth', error: 'Mật khẩu xác nhận không khớp.' });
  res.render('auth/reset-password', { title: 'Đặt lại mật khẩu', layout: 'layouts/auth', success: true });
};

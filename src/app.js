require('dotenv').config();
const express        = require('express');
const path           = require('path');
const cookieParser   = require('cookie-parser');
const methodOverride = require('method-override');
const ejsLayouts     = require('express-ejs-layouts');
const connectDB      = require('./config/db');
const { injectUser, optionalAuth } = require('./middleware/auth');

const app = express();

// ── Connect MongoDB ──
connectDB();

// ── View Engine ──
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));
app.use(ejsLayouts);
app.set('layout', 'layouts/main');

// ── Static files ──
app.use(express.static(path.join(__dirname, '../public')));

// ── Body parser ──
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// ── Cookie parser ──
app.use(cookieParser());

// ── Method Override (PUT/DELETE via POST) ──
app.use(methodOverride('_method'));

// ── Inject current user into all views ──
app.use(optionalAuth);
app.use(injectUser);

// ── Global helpers for EJS ──
app.use((req, res, next) => {
  res.locals.formatPrice = (n) => (n || 0).toLocaleString('vi-VN') + ' đ';
  res.locals.statusLabel = (s) => ({
    pending:   '⏳ Chờ xác nhận',
    confirmed: '✅ Đã xác nhận',
    shipping:  '🚚 Đang giao',
    delivered: '📦 Đã giao',
    cancelled: '❌ Đã hủy',
  }[s] || s);
  res.locals.statusClass = (s) => ({
    pending:   'badge-orange',
    confirmed: 'badge-green',
    shipping:  'badge-water',
    delivered: 'badge-green',
    cancelled: 'badge-gray',
  }[s] || 'badge-gray');
  res.locals.ELECTRIC_CATS = ['Đèn chiếu sáng','Thiết bị điện gia dụng','Dây & ổ cắm điện','Aptomat & cầu dao','Quạt điện'];
  res.locals.WATER_CATS    = ['Ống nước & phụ kiện','Vòi nước','Bơm nước','Bồn chứa nước','Van & khóa nước','Thiết bị lọc nước'];
  res.locals.CAT_SLUG = {
    'Đèn chiếu sáng':'den-chieu-sang', 'Thiết bị điện gia dụng':'thiet-bi-dien-gia-dung',
    'Dây & ổ cắm điện':'day-o-cam-dien', 'Aptomat & cầu dao':'aptomat-cau-dao',
    'Quạt điện':'quat-dien', 'Ống nước & phụ kiện':'ong-nuoc-phu-kien',
    'Vòi nước':'voi-nuoc', 'Bơm nước':'bom-nuoc', 'Bồn chứa nước':'bon-chua-nuoc',
    'Van & khóa nước':'van-khoa-nuoc', 'Thiết bị lọc nước':'thiet-bi-loc-nuoc',
  };
  res.locals.CAT_ICON = {
    'Đèn chiếu sáng':'💡','Thiết bị điện gia dụng':'🔌','Dây & ổ cắm điện':'🔋',
    'Aptomat & cầu dao':'⚙️','Quạt điện':'🌀','Ống nước & phụ kiện':'🪣',
    'Vòi nước':'🚿','Bơm nước':'💧','Bồn chứa nước':'🛁','Van & khóa nước':'🔩','Thiết bị lọc nước':'🧹',
  };
  next();
});

// ── Routes ──
app.use('/', require('./routes/index'));

// ── 404 ──
app.use((req, res) => {
  res.status(404).render('error', {
    title: '404 – Không tìm thấy',
    message: 'Trang bạn tìm kiếm không tồn tại.',
    layout: 'layouts/main'
  });
});

// ── Error handler ──
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).render('error', {
    title: '500 – Lỗi máy chủ',
    message: err.message || 'Đã xảy ra lỗi không mong muốn.',
    layout: 'layouts/main'
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
  console.log(`   Môi trường: ${process.env.NODE_ENV || 'development'}`);
});

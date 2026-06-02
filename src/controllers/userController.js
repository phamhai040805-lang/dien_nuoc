const User             = require('../models/User');
const Product          = require('../models/Product');
const { Banner, Order, Voucher } = require('../models/index');
const fs               = require('fs');
const path             = require('path');

/* ══════════════════════════════
   USER CONTROLLERS
══════════════════════════════ */

// GET /user/profile
exports.profilePage = (req, res) =>
  res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user });

// POST /user/profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, address } = req.body;
    const update = { name, phone, address };
    if (req.file) update.avatar = '/uploads/products/' + req.file.filename;
    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true });
    res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user, success: 'Cập nhật thông tin thành công!' });
  } catch (err) {
    res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user, error: err.message });
  }
};

// POST /user/change-password
exports.changePassword = async (req, res) => {
  try {
    const { oldPassword, newPassword, newPassword2 } = req.body;
    if (newPassword !== newPassword2)
      return res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user, error: 'Mật khẩu xác nhận không khớp.' });
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(oldPassword)))
      return res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user, error: 'Mật khẩu hiện tại không đúng.' });
    user.password = newPassword;
    await user.save();
    res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user, success: 'Đổi mật khẩu thành công!' });
  } catch (err) {
    res.render('user/profile', { title: 'Hồ sơ cá nhân', layout: 'layouts/user', user: req.user, error: err.message });
  }
};

// GET /user/favorites
exports.favorites = async (req, res) => {
  try {
    const user     = await User.findById(req.user._id).populate('favorites');
    res.render('user/favorites', { title: 'Sản phẩm yêu thích', layout: 'layouts/user', favorites: user.favorites || [] });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// POST /user/favorites/toggle
exports.toggleFavorite = async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.user._id);
    const idx  = user.favorites.findIndex(f => f.toString() === productId);
    if (idx >= 0) user.favorites.splice(idx, 1);
    else user.favorites.push(productId);
    await user.save();
    res.json({ ok: true, isFav: idx < 0 });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
};

// GET /user/vouchers
exports.vouchers = async (req, res) => {
  try {
    const vouchers = await Voucher.find({ active: true, expire: { $gte: new Date() } }).sort({ createdAt: -1 });
    res.render('user/vouchers', { title: 'Voucher của tôi', layout: 'layouts/user', vouchers });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

/* ══════════════════════════════
   ADMIN CONTROLLERS
══════════════════════════════ */

// GET /admin
exports.adminDashboard = async (req, res) => {
  try {
    const [productCount, orderCount, userCount, revenue] = await Promise.all([
      Product.countDocuments(),
      Order.countDocuments(),
      User.countDocuments(),
      Order.aggregate([{ $match:{ status:'delivered' } }, { $group:{ _id:null, total:{ $sum:'$total' } } }])
    ]);
    const recentOrders   = await Order.find().sort({ createdAt:-1 }).limit(5).populate('user','name email');
    const recentProducts = await Product.find().sort({ createdAt:-1 }).limit(5);
    res.render('admin/dashboard', {
      title: 'Quản trị – Dashboard', layout: 'layouts/admin',
      stats: { productCount, orderCount, userCount, revenue: revenue[0]?.total || 0 },
      recentOrders, recentProducts,
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// ── PRODUCTS ──
exports.adminProducts = async (req, res) => {
  try {
    const { q='', cat='', page=1 } = req.query;
    const filter = {};
    if (q)   filter.$or = [{ name:{$regex:q,$options:'i'} }, { brand:{$regex:q,$options:'i'} }];
    if (cat) filter.category = cat;
    const PER = 15;
    const total    = await Product.countDocuments(filter);
    const products = await Product.find(filter).sort({ createdAt:-1 }).skip((+page-1)*PER).limit(PER);
    res.render('admin/products', {
      title: 'Quản lý sản phẩm', layout: 'layouts/admin',
      products, q, cat, currentPage:+page, totalPages:Math.ceil(total/PER), totalItems:total,
      electricCats: Product.schema.path('category').enumValues.slice(0,5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
      allCats:      Product.schema.path('category').enumValues,
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/admin' });
  }
};

exports.adminProductNew = (req, res) =>
  res.render('admin/product-form', {
    title: 'Thêm sản phẩm', layout: 'layouts/admin',
    product: null,
    electricCats: Product.schema.path('category').enumValues.slice(0,5),
    waterCats:    Product.schema.path('category').enumValues.slice(5),
  });

exports.adminProductCreate = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) data.image = '/uploads/products/' + req.file.filename;
    await Product.create(data);
    res.redirect('/admin/products?success=created');
  } catch (err) {
    res.render('admin/product-form', {
      title: 'Thêm sản phẩm', layout: 'layouts/admin',
      product: req.body, error: err.message,
      electricCats: Product.schema.path('category').enumValues.slice(0,5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
    });
  }
};

exports.adminProductEdit = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.redirect('/admin/products');
  res.render('admin/product-form', {
    title: 'Sửa sản phẩm', layout: 'layouts/admin',
    product,
    electricCats: Product.schema.path('category').enumValues.slice(0,5),
    waterCats:    Product.schema.path('category').enumValues.slice(5),
  });
};

exports.adminProductUpdate = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.redirect('/admin/products');
    const data = { ...req.body };
    if (req.file) {
      // Delete old image
      if (product.image) {
        const old = path.join(__dirname, '../../public', product.image);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      data.image = '/uploads/products/' + req.file.filename;
    }
    await Product.findByIdAndUpdate(req.params.id, data);
    res.redirect('/admin/products?success=updated');
  } catch (err) {
    res.render('admin/product-form', {
      title: 'Sửa sản phẩm', layout: 'layouts/admin',
      product: { ...req.body, _id: req.params.id }, error: err.message,
      electricCats: Product.schema.path('category').enumValues.slice(0,5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
    });
  }
};

exports.adminProductDelete = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (product?.image) {
      const imgPath = path.join(__dirname, '../../public', product.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await Product.findByIdAndDelete(req.params.id);
    res.redirect('/admin/products?success=deleted');
  } catch { res.redirect('/admin/products'); }
};

// ── BANNERS ──
exports.adminBanners = async (req, res) => {
  const banners = await Banner.find().sort({ order:1, createdAt:-1 });
  res.render('admin/banners', { title: 'Quản lý Banner', layout: 'layouts/admin', banners, success: req.query.success });
};

exports.adminBannerCreate = async (req, res) => {
  try {
    const data = { ...req.body };
    if (req.file) data.image = '/uploads/banners/' + req.file.filename;
    await Banner.create(data);
    res.redirect('/admin/banners?success=created');
  } catch (err) {
    const banners = await Banner.find().sort({ order:1 });
    res.render('admin/banners', { title: 'Quản lý Banner', layout: 'layouts/admin', banners, error: err.message });
  }
};

exports.adminBannerUpdate = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    const data   = { ...req.body };
    if (req.file) {
      if (banner?.image) {
        const old = path.join(__dirname, '../../public', banner.image);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      data.image = '/uploads/banners/' + req.file.filename;
    }
    await Banner.findByIdAndUpdate(req.params.id, data);
    res.redirect('/admin/banners?success=updated');
  } catch { res.redirect('/admin/banners'); }
};

exports.adminBannerDelete = async (req, res) => {
  try {
    const banner = await Banner.findById(req.params.id);
    if (banner?.image) {
      const imgPath = path.join(__dirname, '../../public', banner.image);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }
    await Banner.findByIdAndDelete(req.params.id);
    res.redirect('/admin/banners?success=deleted');
  } catch { res.redirect('/admin/banners'); }
};

// ── REPORTS ──
exports.adminReports = async (req, res) => {
  try {
    const products  = await Product.find();
    const prices    = products.map(p => p.price);
    const total     = prices.reduce((a,b)=>a+b,0);
    const maxPrice  = Math.max(...prices);
    const minPrice  = Math.min(...prices);
    const avgPrice  = prices.length ? Math.round(total/prices.length) : 0;

    // By month (current year)
    const year = new Date().getFullYear();
    const byMonth = await Order.aggregate([
      { $match: { createdAt:{ $gte:new Date(`${year}-01-01`) } } },
      { $group: { _id:{ $month:'$createdAt' }, count:{ $sum:1 }, revenue:{ $sum:'$total' } } },
      { $sort: { _id:1 } }
    ]);

    // By category
    const byCat = await Product.aggregate([
      { $group: { _id:'$category', count:{ $sum:1 } } },
      { $sort: { count:-1 } }
    ]);

    res.render('admin/reports', {
      title: 'Báo cáo & Thống kê', layout: 'layouts/admin',
      stats: { total, maxPrice, minPrice, avgPrice, count: products.length, stock: products.reduce((s,p)=>s+p.stock,0) },
      byMonth: JSON.stringify(byMonth),
      byCat:   JSON.stringify(byCat),
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/admin' });
  }
};

// ── ORDERS (admin) ──
exports.adminOrders = async (req, res) => {
  try {
    const { status='', page=1 } = req.query;
    const filter = status ? { status } : {};
    const PER    = 15;
    const total  = await Order.countDocuments(filter);
    const orders = await Order.find(filter).sort({ createdAt:-1 })
      .skip((+page-1)*PER).limit(PER).populate('user','name email');
    res.render('admin/orders', {
      title: 'Quản lý đơn hàng', layout: 'layouts/admin',
      orders, status, currentPage:+page, totalPages:Math.ceil(total/PER),
      success: req.query.success,
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/admin' });
  }
};

exports.adminOrderUpdate = async (req, res) => {
  try {
    await Order.findByIdAndUpdate(req.params.id, { status: req.body.status, updatedAt: new Date() });
    res.redirect('/admin/orders?success=updated');
  } catch { res.redirect('/admin/orders'); }
};

const Product        = require('../models/Product');
const { Voucher }    = require('../models/index');
const cartMw         = require('../middleware/cart');

// GET /cart
exports.cartPage = (req, res) => {
  res.render('app/cart', {
    title: 'Giỏ hàng', layout: 'layouts/main',
    cart: req.cart,
    cartTotal: res.locals.cartTotal,
    cartCount: res.locals.cartCount,
  });
};

// POST /cart/add
exports.addToCart = async (req, res) => {
  try {
    const { productId, qty = 1 } = req.body;
    const product = await Product.findById(productId);
    if (!product) return res.json({ ok: false, message: 'Sản phẩm không tồn tại.' });

    let raw = [];
    try { raw = JSON.parse(req.cookies.cart || '[]'); } catch { raw = []; }

    const idx = raw.findIndex(c => c.id === productId);
    if (idx >= 0) raw[idx].qty += +qty;
    else raw.push({ id: productId, qty: +qty });

    res.cookie('cart', JSON.stringify(raw), { httpOnly: true, maxAge: 7*24*60*60*1000 });
    const count = raw.reduce((s, c) => s + c.qty, 0);
    res.json({ ok: true, count, message: `Đã thêm "${product.name}" vào giỏ hàng!` });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
};

// POST /cart/update
exports.updateCart = (req, res) => {
  const { productId, qty } = req.body;
  let raw = [];
  try { raw = JSON.parse(req.cookies.cart || '[]'); } catch { raw = []; }
  const idx = raw.findIndex(c => c.id === productId);
  if (idx >= 0) {
    if (+qty <= 0) raw.splice(idx, 1);
    else raw[idx].qty = +qty;
  }
  res.cookie('cart', JSON.stringify(raw), { httpOnly: true, maxAge: 7*24*60*60*1000 });
  res.redirect('/cart');
};

// POST /cart/remove
exports.removeFromCart = (req, res) => {
  const { productId } = req.body;
  let raw = [];
  try { raw = JSON.parse(req.cookies.cart || '[]'); } catch { raw = []; }
  raw = raw.filter(c => c.id !== productId);
  res.cookie('cart', JSON.stringify(raw), { httpOnly: true, maxAge: 7*24*60*60*1000 });
  res.redirect('/cart');
};

// POST /cart/clear
exports.clearCart = (req, res) => {
  res.clearCookie('cart');
  res.redirect('/cart');
};

// POST /cart/apply-voucher (API)
exports.applyVoucher = async (req, res) => {
  try {
    const { code, total } = req.body;
    const voucher = await Voucher.findOne({ code: code.toUpperCase(), active: true });
    if (!voucher)
      return res.json({ ok: false, message: 'Mã voucher không hợp lệ hoặc đã hết hạn.' });
    if (new Date(voucher.expire) < new Date())
      return res.json({ ok: false, message: 'Mã voucher đã hết hạn.' });
    if (voucher.used >= voucher.maxUse)
      return res.json({ ok: false, message: 'Mã voucher đã hết lượt sử dụng.' });
    if (+total < voucher.minOrder)
      return res.json({ ok: false, message: `Đơn hàng tối thiểu ${voucher.minOrder.toLocaleString('vi-VN')} đ để dùng voucher này.` });

    let discount = 0;
    if (voucher.type === 'percent') discount = Math.round(+total * voucher.value / 100);
    if (voucher.type === 'fixed')   discount = voucher.value;
    if (voucher.type === 'ship')    discount = 30000; // free ship

    res.json({ ok: true, discount, label: voucher.discountLabel, name: voucher.name, message: `Áp dụng "${voucher.name}" thành công!` });
  } catch (err) {
    res.json({ ok: false, message: err.message });
  }
};

const Product = require('../models/Product');

// Cart is stored as JSON in cookie: [{id, qty}]
exports.loadCart = async (req, res, next) => {
  try {
    let raw = [];
    try { raw = JSON.parse(req.cookies.cart || '[]'); } catch { raw = []; }

    const items = [];
    for (const entry of raw) {
      const prod = await Product.findById(entry.id);
      if (prod) {
        items.push({
          product: prod,
          qty:     entry.qty,
          subtotal: prod.price * entry.qty
        });
      }
    }
    req.cart        = items;
    res.locals.cart = items;
    res.locals.cartCount = items.reduce((s, c) => s + c.qty, 0);
    res.locals.cartTotal = items.reduce((s, c) => s + c.subtotal, 0);
  } catch {
    req.cart = [];
    res.locals.cart = [];
    res.locals.cartCount = 0;
    res.locals.cartTotal = 0;
  }
  next();
};

exports.saveCart = (req, res) => {
  const raw = (req.cart || []).map(c => ({ id: c.product._id.toString(), qty: c.qty }));
  res.cookie('cart', JSON.stringify(raw), {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000
  });
};

exports.clearCart = (req, res) => {
  req.cart = [];
  res.clearCookie('cart');
};

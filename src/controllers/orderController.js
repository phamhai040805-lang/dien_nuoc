const { Order, Voucher } = require('../models/index');
const cartMw             = require('../middleware/cart');

// GET /checkout
exports.checkoutPage = (req, res) => {
  if (!req.cart?.length) return res.redirect('/cart');
  res.render('app/checkout', {
    title: 'Thanh toán', layout: 'layouts/main',
    cart: req.cart, cartTotal: res.locals.cartTotal,
    user: req.user,
  });
};

// POST /checkout
exports.placeOrder = async (req, res) => {
  try {
    const { name, phone, email, address, note, payMethod, voucher: voucherCode } = req.body;
    if (!name || !phone || !address) {
      return res.render('app/checkout', {
        title: 'Thanh toán', layout: 'layouts/main',
        cart: req.cart, cartTotal: res.locals.cartTotal,
        user: req.user, error: 'Vui lòng điền đầy đủ thông tin giao hàng.',
      });
    }

    let total    = res.locals.cartTotal;
    let shipping = total >= 500000 ? 0 : 30000;
    let discount = 0;

    if (voucherCode) {
      const v = await Voucher.findOne({ code: voucherCode.toUpperCase(), active: true });
      if (v && new Date(v.expire) > new Date() && total >= v.minOrder) {
        if (v.type === 'percent') discount = Math.round(total * v.value / 100);
        if (v.type === 'fixed')   discount = v.value;
        if (v.type === 'ship')    shipping = 0;
        v.used += 1;
        await v.save();
      }
    }

    total = total - discount + shipping;

    const items = req.cart.map(c => ({
      product: c.product._id,
      name:    c.product.name,
      brand:   c.product.brand,
      price:   c.product.price,
      qty:     c.qty,
      image:   c.product.image,
      icon:    c.product.icon,
    }));

    await Order.create({
      user: req.user._id, items, total, shipping,
      name, phone, email, address, note,
      payMethod: payMethod || 'cod',
      voucher: voucherCode || '',
    });

    cartMw.clearCart(req, res);
    res.redirect('/user/orders?success=1');
  } catch (err) {
    res.render('app/checkout', {
      title: 'Thanh toán', layout: 'layouts/main',
      cart: req.cart, cartTotal: res.locals.cartTotal,
      user: req.user, error: err.message,
    });
  }
};

// GET /user/orders
exports.myOrders = async (req, res) => {
  try {
    const { status = '', page = 1 } = req.query;
    const filter = { user: req.user._id };
    if (status) filter.status = status;
    const orders = await Order.find(filter).sort({ createdAt: -1 })
      .skip((+page - 1) * 10).limit(10);
    const total  = await Order.countDocuments(filter);
    res.render('user/orders', {
      title: 'Đơn hàng của tôi', layout: 'layouts/user',
      orders, status, currentPage: +page,
      totalPages: Math.ceil(total / 10), success: req.query.success,
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// GET /user/orders/:id
exports.orderDetail = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (!order) return res.redirect('/user/orders');
    res.render('user/order-detail', {
      title: 'Chi tiết đơn hàng', layout: 'layouts/user', order,
    });
  } catch { res.redirect('/user/orders'); }
};

// POST /user/orders/:id/cancel
exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
    if (order && order.status === 'pending') {
      order.status = 'cancelled';
      await order.save();
    }
    res.redirect('/user/orders');
  } catch { res.redirect('/user/orders'); }
};

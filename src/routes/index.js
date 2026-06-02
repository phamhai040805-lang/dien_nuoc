const express   = require('express');
const router    = express.Router();
const { protect, adminOnly, optionalAuth } = require('../middleware/auth');
const { loadCart } = require('../middleware/cart');
const { uploadProduct, uploadBanner } = require('../config/multer');

const authCtrl    = require('../controllers/authController');
const productCtrl = require('../controllers/productController');
const cartCtrl    = require('../controllers/cartController');
const orderCtrl   = require('../controllers/orderController');
const userCtrl    = require('../controllers/userController');

// ══ PUBLIC ══
router.get('/',                         optionalAuth, loadCart, productCtrl.home);
router.get('/products',                 optionalAuth, loadCart, productCtrl.products);
router.get('/products/category/:slug',  optionalAuth, loadCart, productCtrl.category);
router.get('/products/:id',             optionalAuth, loadCart, productCtrl.detail);
router.get('/search',                   optionalAuth, productCtrl.search);

// ══ CART ══
router.get('/cart',               optionalAuth, loadCart, cartCtrl.cartPage);
router.post('/cart/add',          optionalAuth, loadCart, cartCtrl.addToCart);
router.post('/cart/update',       optionalAuth, loadCart, cartCtrl.updateCart);
router.post('/cart/remove',       optionalAuth, loadCart, cartCtrl.removeFromCart);
router.post('/cart/clear',        optionalAuth, loadCart, cartCtrl.clearCart);
router.post('/cart/apply-voucher',optionalAuth, loadCart, cartCtrl.applyVoucher);

// ══ CHECKOUT ══
router.get('/checkout',  protect, loadCart, orderCtrl.checkoutPage);
router.post('/checkout', protect, loadCart, orderCtrl.placeOrder);

// ══ AUTH ══
router.get('/auth/login',          authCtrl.loginPage);
router.post('/auth/login',         authCtrl.login);
router.get('/auth/register',       authCtrl.registerPage);
router.post('/auth/register',      authCtrl.register);
router.get('/auth/logout',         authCtrl.logout);
router.get('/auth/forgot-password',authCtrl.forgotPage);
router.post('/auth/forgot-password',authCtrl.forgotPassword);
router.get('/auth/reset-password', authCtrl.resetPage);
router.post('/auth/reset-password',authCtrl.resetPassword);
router.get('/auth/verify-email',   authCtrl.verifyPage);

// ══ USER ══
router.get('/user/profile',   protect, loadCart, userCtrl.profilePage);
router.post('/user/profile',  protect, uploadProduct.single('avatar'), userCtrl.updateProfile);
router.post('/user/change-password', protect, userCtrl.changePassword);
router.get('/user/favorites',        protect, loadCart, userCtrl.favorites);
router.post('/user/favorites/toggle',protect, userCtrl.toggleFavorite);
router.get('/user/vouchers',         protect, loadCart, userCtrl.vouchers);
router.get('/user/orders',           protect, loadCart, orderCtrl.myOrders);
router.get('/user/orders/:id',       protect, loadCart, orderCtrl.orderDetail);
router.post('/user/orders/:id/cancel', protect, orderCtrl.cancelOrder);

// ══ ADMIN ══
router.get('/admin',          protect, adminOnly, userCtrl.adminDashboard);
router.get('/admin/products', protect, adminOnly, userCtrl.adminProducts);
router.get('/admin/products/new', protect, adminOnly, userCtrl.adminProductNew);
router.post('/admin/products',    protect, adminOnly, uploadProduct.single('image'), userCtrl.adminProductCreate);
router.get('/admin/products/:id/edit', protect, adminOnly, userCtrl.adminProductEdit);
router.post('/admin/products/:id',     protect, adminOnly, uploadProduct.single('image'), userCtrl.adminProductUpdate);
router.post('/admin/products/:id/delete', protect, adminOnly, userCtrl.adminProductDelete);

router.get('/admin/banners',        protect, adminOnly, userCtrl.adminBanners);
router.post('/admin/banners',       protect, adminOnly, uploadBanner.single('image'), userCtrl.adminBannerCreate);
router.post('/admin/banners/:id',   protect, adminOnly, uploadBanner.single('image'), userCtrl.adminBannerUpdate);
router.post('/admin/banners/:id/delete', protect, adminOnly, userCtrl.adminBannerDelete);

router.get('/admin/reports',  protect, adminOnly, userCtrl.adminReports);
router.get('/admin/orders',   protect, adminOnly, userCtrl.adminOrders);
router.post('/admin/orders/:id', protect, adminOnly, userCtrl.adminOrderUpdate);

module.exports = router;

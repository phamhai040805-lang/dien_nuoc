# ĐiệnNước Pro – Express.js + EJS + MongoDB

## Cấu trúc dự án
```
diennuoc-express/
├── src/
│   ├── app.js                  # Entry point
│   ├── config/
│   │   ├── db.js               # Kết nối MongoDB
│   │   └── multer.js           # Upload ảnh
│   ├── models/
│   │   ├── User.js             # Model người dùng
│   │   ├── Product.js          # Model sản phẩm
│   │   └── index.js            # Banner, Order, Voucher
│   ├── controllers/
│   │   ├── authController.js   # Đăng nhập/đăng ký
│   │   ├── productController.js# Sản phẩm
│   │   ├── cartController.js   # Giỏ hàng
│   │   ├── orderController.js  # Đơn hàng
│   │   └── userController.js   # User + Admin
│   ├── middleware/
│   │   ├── auth.js             # JWT middleware
│   │   └── cart.js             # Cart middleware
│   └── routes/
│       └── index.js            # Tất cả routes
├── views/
│   ├── layouts/                # main, auth, admin
│   ├── partials/               # navbar, footer, ...
│   ├── app/                    # index, products, cart, checkout...
│   ├── auth/                   # login, register, ...
│   ├── user/                   # profile, orders, ...
│   └── admin/                  # dashboard, products, banners...
├── public/
│   ├── css/shared.css          # CSS dùng chung
│   ├── css/admin.css           # CSS admin
│   ├── js/main.js              # JS client dùng chung
│   ├── js/admin.js             # JS admin
│   └── uploads/                # Ảnh upload
├── seed.js                     # Khởi tạo dữ liệu mẫu
├── .env                        # Biến môi trường
└── package.json
```

## Cài đặt & Chạy

### 1. Yêu cầu
- Node.js >= 18
- MongoDB (local hoặc Atlas)

### 2. Cài dependencies
```bash
npm install
```

### 3. Cấu hình .env
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/diennuoc
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
NODE_ENV=development
```

### 4. Seed dữ liệu mẫu
```bash
node seed.js
```

### 5. Chạy server
```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

### 6. Truy cập
- Trang chủ:  http://localhost:3000
- Admin:      http://localhost:3000/admin
- Login admin: admin@diennuoc.vn / admin123
- Login user:  user@diennuoc.vn  / user123

## Routes chính
| Method | URL | Mô tả |
|--------|-----|-------|
| GET    | /   | Trang chủ |
| GET    | /products | Danh sách SP |
| GET    | /products/:id | Chi tiết SP |
| GET    | /products/category/:slug | SP theo danh mục |
| GET/POST | /cart | Giỏ hàng |
| GET/POST | /checkout | Thanh toán |
| GET/POST | /auth/login | Đăng nhập |
| GET/POST | /auth/register | Đăng ký |
| GET    | /user/profile | Hồ sơ cá nhân |
| GET    | /user/orders | Đơn hàng |
| GET    | /admin | Dashboard admin |
| GET    | /admin/products | Quản lý SP |
| GET    | /admin/banners | Quản lý Banner |
| GET    | /admin/orders | Quản lý đơn hàng |
| GET    | /admin/reports | Báo cáo thống kê |

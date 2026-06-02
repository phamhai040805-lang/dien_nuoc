/**
 * SEED DATABASE – Chạy 1 lần để khởi tạo dữ liệu mẫu
 * $ node seed.js
 */
require('dotenv').config();
const mongoose  = require('mongoose');
const bcrypt    = require('bcryptjs');
const User      = require('./src/models/User');
const Product   = require('./src/models/Product');
const { Banner, Voucher } = require('./src/models/index');

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB');

  // Clear existing
  await Promise.all([User.deleteMany(), Product.deleteMany(), Banner.deleteMany(), Voucher.deleteMany()]);
  console.log('🗑  Cleared existing data');

  // Admin user
  await User.create({
    name: 'Admin ĐiệnNước Pro', email: 'admin@diennuoc.vn',
    password: 'admin123', role: 'admin', isVerified: true,
    phone: '0901234567', address: '123 Phố Huế, Hai Bà Trưng, Hà Nội'
  });
  // Sample user
  await User.create({
    name: 'Nguyễn Văn A', email: 'user@diennuoc.vn',
    password: 'user123', role: 'user', isVerified: true,
    phone: '0987654321', address: '456 Đường Láng, Đống Đa, Hà Nội'
  });
  console.log('👤 Users created  →  admin@diennuoc.vn / admin123');

  // Products
  const products = [
    { name:'Đèn LED Bulb 12W',           brand:'Điện Quang',      category:'Đèn chiếu sáng',          price:85000,   stock:120, icon:'💡', desc:'Đèn LED tiết kiệm điện, tuổi thọ 25.000 giờ, ánh sáng trắng 6500K' },
    { name:'Đèn tuýp LED T8 18W',        brand:'Philips',         category:'Đèn chiếu sáng',          price:95000,   stock:150, icon:'💡', desc:'Đèn tuýp LED 18W, ánh sáng trắng, phù hợp văn phòng' },
    { name:'Quạt điện trần 3 cánh',      brand:'Panasonic',       category:'Quạt điện',               price:1250000, stock:30,  icon:'🌀', desc:'Quạt trần 3 cánh điều tốc, phù hợp phòng rộng đến 25m²' },
    { name:'Quạt đứng 45W',              brand:'Asia',            category:'Quạt điện',               price:680000,  stock:45,  icon:'🌀', desc:'Quạt đứng 45W, 3 cấp độ gió, timer 2h' },
    { name:'Aptomat 2P 32A',             brand:'Schneider',       category:'Aptomat & cầu dao',       price:320000,  stock:85,  icon:'⚙️', desc:'Aptomat bảo vệ quá tải, dòng điện 32A, chuẩn IEC' },
    { name:'Aptomat 1P 20A',             brand:'LS Electric',     category:'Aptomat & cầu dao',       price:180000,  stock:120, icon:'⚙️', desc:'Aptomat 1 pha 20A, bảo vệ ngắn mạch' },
    { name:'Ổ cắm điện 3 lỗ',           brand:'Lioa',            category:'Dây & ổ cắm điện',        price:65000,   stock:200, icon:'🔌', desc:'Ổ cắm điện 3 lỗ chịu tải 16A, chuẩn Việt Nam' },
    { name:'Dây điện CVV 2×1.5',        brand:'Cadivi',          category:'Dây & ổ cắm điện',        price:12000,   stock:1000,icon:'🔋', desc:'Dây điện đôi CVV 1.5mm², cách điện PVC, cuộn 100m' },
    { name:'Thiết bị điện thông minh',  brand:'Xiaomi',          category:'Thiết bị điện gia dụng',  price:450000,  stock:35,  icon:'🔌', desc:'Ổ cắm thông minh Wi-Fi, điều khiển qua app, hẹn giờ' },
    { name:'Máy bơm nước 250W',         brand:'Pentax',          category:'Bơm nước',                price:2800000, stock:15,  icon:'💧', desc:'Máy bơm tự động 250W, lưu lượng 40L/phút, áp suất 2.5 bar' },
    { name:'Máy bơm chìm 370W',         brand:'Ebara',           category:'Bơm nước',                price:3500000, stock:8,   icon:'💧', desc:'Máy bơm chìm 370W dùng cho giếng, độ sâu tối đa 30m' },
    { name:'Vòi nước inox 304',         brand:'Teka',            category:'Vòi nước',                price:450000,  stock:60,  icon:'🚿', desc:'Vòi bếp inox 304, xoay 360°, chống gỉ, tiết kiệm nước' },
    { name:'Vòi lavabo cảm ứng',        brand:'Grohe',           category:'Vòi nước',                price:1850000, stock:20,  icon:'🚿', desc:'Vòi cảm ứng hồng ngoại, tiết kiệm nước 50%, pin AA' },
    { name:'Ống nước PPR 21mm',         brand:'Tiền Phong',      category:'Ống nước & phụ kiện',     price:28000,   stock:500, icon:'🪣', desc:'Ống PPR PN20, chịu nhiệt 95°C, áp lực 20 bar' },
    { name:'Co 90° PPR 21mm',           brand:'Tiền Phong',      category:'Ống nước & phụ kiện',     price:8000,    stock:300, icon:'🪣', desc:'Co nối 90° PPR, dùng kèm ống PPR 21mm' },
    { name:'Bồn chứa nước 500L',        brand:'Tân Á Đại Thành', category:'Bồn chứa nước',           price:1850000, stock:8,   icon:'🛁', desc:'Bồn nhựa PE 3 lớp, chống tia UV, có vạch báo mực nước' },
    { name:'Bồn chứa nước 1000L',       brand:'Toàn Mỹ',         category:'Bồn chứa nước',           price:3200000, stock:5,   icon:'🛁', desc:'Bồn đứng 1000L HDPE, chịu nhiệt, bảo hành 5 năm' },
    { name:'Van cầu inox DN25',         brand:'Vinacomin',       category:'Van & khóa nước',         price:185000,  stock:80,  icon:'🔩', desc:'Van cầu inox 304, áp lực 10 bar, nhiệt độ max 180°C' },
    { name:'Van bi đồng DN20',          brand:'Kitz',            category:'Van & khóa nước',         price:145000,  stock:100, icon:'🔩', desc:'Van bi đồng DN20, ren trong ngoài, tiêu chuẩn JIS' },
    { name:'Thiết bị lọc nước 5 cấp',  brand:'Kangaroo',        category:'Thiết bị lọc nước',       price:3500000, stock:12,  icon:'🧹', desc:'Máy lọc nước RO 5 lõi, lọc sạch 99%, công suất 10L/h' },
  ];
  await Product.insertMany(products);
  console.log(`📦 ${products.length} products created`);

  // Banners
  await Banner.insertMany([
    { title:'Vật tư Điện – Nước Chất lượng cao', sub:'Chuyên cung cấp thiết bị điện gia dụng & hệ thống nước sạch cho công trình và gia đình', cta:'Khám phá ngay', status:1, order:1 },
    { title:'Ưu đãi tháng này – Giảm 20%',       sub:'Đèn LED, quạt điện, ống nước – hàng chính hãng giá tốt nhất thị trường',               cta:'Mua ngay',      status:1, order:2 },
    { title:'Freeship toàn quốc cho đơn từ 500K', sub:'Giao hàng nhanh trong ngày nội thành Hà Nội – Bảo hành 12 tháng',                        cta:'Mua sắm ngay',  status:1, order:3 },
  ]);
  console.log('🖼  3 banners created');

  // Vouchers
  await Voucher.insertMany([
    { code:'DIEN20',   name:'Giảm 20% Đồ Điện',       desc:'Áp dụng cho tất cả sản phẩm điện',              type:'percent', value:20,    minOrder:500000,  expire:new Date('2025-12-31') },
    { code:'NUOC50K',  name:'Giảm 50.000đ Đồ Nước',   desc:'Áp dụng cho đơn hàng từ 300.000đ',              type:'fixed',   value:50000, minOrder:300000,  expire:new Date('2025-12-31') },
    { code:'FREESHIP', name:'Miễn phí vận chuyển',     desc:'Áp dụng cho mọi đơn hàng không giới hạn',        type:'ship',    value:30000, minOrder:0,       expire:new Date('2025-06-30') },
    { code:'WELCOME10',name:'Giảm 10% cho thành viên', desc:'Dành riêng cho khách hàng đăng ký mới',           type:'percent', value:10,    minOrder:200000,  expire:new Date('2025-12-31') },
  ]);
  console.log('🎟  4 vouchers created');

  console.log('\n🎉 Seed completed!');
  console.log('   Admin: admin@diennuoc.vn / admin123');
  console.log('   User:  user@diennuoc.vn  / user123');
  console.log(`   URL:   http://localhost:${process.env.PORT||3000}`);
  process.exit(0);
}

seed().catch(err => { console.error('❌ Seed failed:', err); process.exit(1); });

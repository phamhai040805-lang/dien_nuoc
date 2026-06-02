const mongoose = require('mongoose');

const ELECTRIC_CATS = ['Đèn chiếu sáng','Thiết bị điện gia dụng','Dây & ổ cắm điện','Aptomat & cầu dao','Quạt điện'];
const WATER_CATS    = ['Ống nước & phụ kiện','Vòi nước','Bơm nước','Bồn chứa nước','Van & khóa nước','Thiết bị lọc nước'];
const ALL_CATS      = [...ELECTRIC_CATS, ...WATER_CATS];

const ProductSchema = new mongoose.Schema({
  name:     { type: String, required: true, trim: true },
  brand:    { type: String, required: true, trim: true },
  category: { type: String, required: true, enum: ALL_CATS },
  price:    { type: Number, required: true, min: 0 },
  stock:    { type: Number, required: true, min: 0, default: 0 },
  desc:     { type: String, default: '' },
  icon:     { type: String, default: '📦' },
  image:    { type: String, default: '' },   // path: /uploads/products/xxx.jpg
  type:     { type: String, enum: ['electric','water'], default: 'electric' },
  createdAt:{ type: Date, default: Date.now }
});

// Auto-set type based on category
ProductSchema.pre('save', function (next) {
  this.type = ELECTRIC_CATS.includes(this.category) ? 'electric' : 'water';
  next();
});

// Virtual: formatted price
ProductSchema.virtual('priceFormatted').get(function () {
  return this.price.toLocaleString('vi-VN') + ' đ';
});

// Virtual: stock status
ProductSchema.virtual('stockLow').get(function () {
  return this.stock < 20;
});

ProductSchema.set('toJSON', { virtuals: true });
ProductSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', ProductSchema);
module.exports.ELECTRIC_CATS = ELECTRIC_CATS;
module.exports.WATER_CATS    = WATER_CATS;
module.exports.ALL_CATS      = ALL_CATS;

const mongoose = require('mongoose');

// ── BANNER ──
const BannerSchema = new mongoose.Schema({
  title:  { type: String, default: '' },
  sub:    { type: String, default: '' },
  cta:    { type: String, default: '' },
  image:  { type: String, default: '' },
  status: { type: Number, enum: [0, 1], default: 1 },
  order:  { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});
const Banner = mongoose.model('Banner', BannerSchema);

// ── ORDER ──
const OrderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name:    String,
  brand:   String,
  price:   Number,
  qty:     { type: Number, min: 1 },
  image:   String,
  icon:    String,
});

const OrderSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items:      [OrderItemSchema],
  total:      { type: Number, required: true },
  shipping:   { type: Number, default: 0 },
  name:       String,
  phone:      String,
  email:      String,
  address:    String,
  note:       String,
  payMethod:  { type: String, enum: ['cod','bank','momo'], default: 'cod' },
  status:     { type: String, enum: ['pending','confirmed','shipping','delivered','cancelled'], default: 'pending' },
  voucher:    String,
  createdAt:  { type: Date, default: Date.now },
  updatedAt:  { type: Date, default: Date.now }
});

OrderSchema.virtual('totalFormatted').get(function () {
  return this.total.toLocaleString('vi-VN') + ' đ';
});
OrderSchema.set('toJSON', { virtuals: true });
OrderSchema.set('toObject', { virtuals: true });

const Order = mongoose.model('Order', OrderSchema);

// ── VOUCHER ──
const VoucherSchema = new mongoose.Schema({
  code:     { type: String, required: true, unique: true, uppercase: true },
  name:     { type: String, required: true },
  desc:     { type: String, default: '' },
  type:     { type: String, enum: ['percent','fixed','ship'], default: 'percent' },
  value:    { type: Number, required: true },   // percent or fixed amount
  minOrder: { type: Number, default: 0 },
  maxUse:   { type: Number, default: 999 },
  used:     { type: Number, default: 0 },
  expire:   { type: Date, required: true },
  active:   { type: Boolean, default: true },
  createdAt:{ type: Date, default: Date.now }
});

VoucherSchema.virtual('discountLabel').get(function () {
  if (this.type === 'percent') return this.value + '%';
  if (this.type === 'fixed')   return this.value.toLocaleString('vi-VN') + 'đ';
  return 'Freeship';
});
VoucherSchema.set('toJSON', { virtuals: true });
VoucherSchema.set('toObject', { virtuals: true });

const Voucher = mongoose.model('Voucher', VoucherSchema);

module.exports = { Banner, Order, Voucher };

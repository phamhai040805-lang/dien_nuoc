const Product = require('../models/Product');
const { Banner } = require('../models/index');

const CAT_SLUG = {
  'den-chieu-sang':            'Đèn chiếu sáng',
  'thiet-bi-dien-gia-dung':    'Thiết bị điện gia dụng',
  'day-o-cam-dien':            'Dây & ổ cắm điện',
  'aptomat-cau-dao':           'Aptomat & cầu dao',
  'quat-dien':                 'Quạt điện',
  'ong-nuoc-phu-kien':         'Ống nước & phụ kiện',
  'voi-nuoc':                  'Vòi nước',
  'bom-nuoc':                  'Bơm nước',
  'bon-chua-nuoc':             'Bồn chứa nước',
  'van-khoa-nuoc':             'Van & khóa nước',
  'thiet-bi-loc-nuoc':         'Thiết bị lọc nước',
};

// GET / (trang chủ)
exports.home = async (req, res) => {
  try {
    const banners  = await Banner.find({ status: 1 }).sort({ order: 1 });
    const featured = await Product.find().sort({ createdAt: -1 }).limit(8);
    res.render('app/index', {
      title: 'ĐiệnNước Pro – Trang chủ',
      layout: 'layouts/main',
      banners, featured,
      electricCats: Product.schema.path('category').enumValues.slice(0, 5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// GET /products
exports.products = async (req, res) => {
  try {
    const { q = '', sort = '', type = '', page = 1 } = req.query;
    const PER_PAGE = 12;
    const filter = {};
    if (q)    filter.$or = [
      { name:  { $regex: q, $options: 'i' } },
      { brand: { $regex: q, $options: 'i' } },
    ];
    if (type === 'electric') filter.type = 'electric';
    if (type === 'water')    filter.type = 'water';

    let sortObj = { createdAt: -1 };
    if (sort === 'pa')    sortObj = { price: 1 };
    if (sort === 'pd')    sortObj = { price: -1 };
    if (sort === 'n')     sortObj = { name: 1 };
    if (sort === 'stock') sortObj = { stock: -1 };

    const total    = await Product.countDocuments(filter);
    const products = await Product.find(filter).sort(sortObj)
      .skip((page - 1) * PER_PAGE).limit(PER_PAGE);

    res.render('app/products', {
      title: 'Tất cả sản phẩm', layout: 'layouts/main',
      products, q, sort, type,
      currentPage: +page,
      totalPages:  Math.ceil(total / PER_PAGE),
      totalItems:  total,
      electricCats: Product.schema.path('category').enumValues.slice(0, 5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// GET /products/category/:slug
exports.category = async (req, res) => {
  try {
    const catName = CAT_SLUG[req.params.slug];
    if (!catName) return res.redirect('/products');
    const { sort = '', q = '' } = req.query;
    const filter = { category: catName };
    if (q) filter.$or = [{ name:{$regex:q,$options:'i'} }, { brand:{$regex:q,$options:'i'} }];
    let sortObj = { createdAt: -1 };
    if (sort === 'pa') sortObj = { price: 1 };
    if (sort === 'pd') sortObj = { price: -1 };
    if (sort === 'n')  sortObj = { name: 1 };
    const products = await Product.find(filter).sort(sortObj);
    res.render('app/category', {
      title: catName, layout: 'layouts/main',
      products, catName, slug: req.params.slug, sort, q,
      electricCats: Product.schema.path('category').enumValues.slice(0, 5),
      waterCats:    Product.schema.path('category').enumValues.slice(5),
    });
  } catch (err) {
    res.render('error', { title: 'Lỗi', message: err.message, layout: 'layouts/main' });
  }
};

// GET /products/:id
exports.detail = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.redirect('/products');
    const related = await Product.find({
      category: product.category,
      _id: { $ne: product._id }
    }).limit(4);
    const isFav = req.user?.favorites?.some(f => f.toString() === product._id.toString()) || false;
    res.render('app/product-detail', {
      title: product.name, layout: 'layouts/main',
      product, related, isFav,
    });
  } catch (err) {
    res.redirect('/products');
  }
};

// GET /search (JSON API)
exports.search = async (req, res) => {
  try {
    const { q = '' } = req.query;
    if (!q.trim()) return res.json([]);
    const results = await Product.find({
      $or: [
        { name:     { $regex: q, $options: 'i' } },
        { brand:    { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ]
    }).limit(8).select('name brand price category image icon type');
    res.json(results);
  } catch {
    res.json([]);
  }
};

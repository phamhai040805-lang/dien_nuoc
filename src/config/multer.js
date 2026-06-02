const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

function makeStorage(dest) {
  const dir = path.join(__dirname, '../../public/uploads', dest);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  return multer.diskStorage({
    destination: (req, file, cb) => cb(null, dir),
    filename:    (req, file, cb) => {
      const unique = Date.now() + '-' + Math.round(Math.random() * 1e6);
      cb(null, unique + path.extname(file.originalname));
    }
  });
}

const imageFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) cb(null, true);
  else cb(new Error('Chỉ chấp nhận file ảnh!'), false);
};

exports.uploadProduct = multer({
  storage: makeStorage('products'),
  fileFilter: imageFilter,
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

exports.uploadBanner = multer({
  storage: makeStorage('banners'),
  fileFilter: imageFilter,
  limits: { fileSize: 8 * 1024 * 1024 } // 8MB
});

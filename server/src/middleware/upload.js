const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');
const ApiError = require('../utils/ApiError');

// it is for event logo 
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const logoStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'event-platform',
    allowed_formats: ['jpg', 'png', 'webp'],
  },
});

const eventMediaStorage = new CloudinaryStorage({
  cloudinary,
  params: async (req, file) => ({
    folder: 'event-platform',
    resource_type: file.fieldname === 'banner' ? 'auto' : 'image',
  }),
});

const upload = multer({
  storage: logoStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, 'Only JPG, PNG or WEBP images are allowed'));
  },
});

const uploadEventMedia = multer({
  storage: eventMediaStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB for video/image banners
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'banner') {
      if (file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/')) {
        return cb(null, true);
      }
      return cb(new ApiError(400, 'Banner must be an image or video file'));
    }
    if (ALLOWED_IMAGE_TYPES.includes(file.mimetype)) return cb(null, true);
    cb(new ApiError(400, 'Logo must be a JPG, PNG or WEBP image'));
  },
});

// Cloudinary returns a full https URL in `path`
const fileUrl = (file) => file.path;

module.exports = { upload, uploadEventMedia, fileUrl };

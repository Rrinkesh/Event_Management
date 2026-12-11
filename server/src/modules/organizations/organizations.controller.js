const asyncHandler = require('../../utils/asyncHandler');
const { fileUrl } = require('../../middleware/upload');

// Organization Profile: updates name, phone, description, and optional Cloudinary logo
exports.updateMe = asyncHandler(async (req, res) => {
  Object.assign(req.org, req.body);
  if (req.file) {
    req.org.logoUrl = fileUrl(req.file);
  }
  await req.org.save();
  res.json({ success: true, data: req.org });
});

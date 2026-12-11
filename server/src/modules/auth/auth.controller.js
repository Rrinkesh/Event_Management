const Organization = require('../organizations/Organization.model');
const cloudinary = require('../../config/cloudinary');
const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { fileUrl } = require('../../middleware/upload');

// Called right after the frontend creates the Firebase user
exports.register = asyncHandler(async (req, res) => {
  const { uid, email: tokenEmail } = req.firebaseUser;

  const cleanupUploadedLogo = () => {
    if (req.file?.filename) {
      cloudinary.uploader.destroy(req.file.filename).catch(() => {});
    }
  };

  // The email in the form must be the one Firebase authenticated
  if (req.body.email !== tokenEmail?.toLowerCase()) {
    cleanupUploadedLogo();
    throw new ApiError(400, 'Email must match your login email');
  }
  if (await Organization.exists({ firebaseUid: uid })) {
    cleanupUploadedLogo();
    throw new ApiError(409, 'Organization already registered');
  }

  try {
    const org = await Organization.create({
      ...req.body,
      firebaseUid: uid,
      logoUrl: req.file ? fileUrl(req.file) : undefined,
    });

    res.status(201).json({ success: true, data: org });
  } catch (err) {
    cleanupUploadedLogo();
    throw err;
  }
});

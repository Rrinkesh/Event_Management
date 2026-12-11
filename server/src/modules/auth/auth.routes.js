const router = require('express').Router();
const { requireAuth, requireOrganization } = require('../../middleware/auth');
const { upload } = require('../../middleware/upload');
const validate = require('../../middleware/validate');
const { registerSchema } = require('./auth.schema');
const controller = require('./auth.controller');

// Multipart form: text fields + optional logo
router.post('/register', requireAuth, upload.single('logo'), validate(registerSchema), controller.register);

// Frontend calls this after login to load the org profile
router.get('/me', requireAuth, requireOrganization, (req, res) => {
  res.json({ success: true, data: req.org });
});

// Logout is handled by Firebase on the frontend (signOut). The API is stateless.

module.exports = router;

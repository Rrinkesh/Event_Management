const router = require('express').Router();
const { protectOrganization } = require('../../middleware/auth');
const { upload } = require('../../middleware/upload');
const validate = require('../../middleware/validate');
const { updateOrganizationSchema } = require('./organizations.schema');
const controller = require('./organizations.controller');

router.patch('/me', ...protectOrganization, upload.single('logo'), validate(updateOrganizationSchema), controller.updateMe);

module.exports = router;

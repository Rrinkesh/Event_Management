const { Router } = require('express');
const { protectOrganization } = require('../../middleware/auth');
const controller = require('./registration.controller');

const router = Router({ mergeParams: true });

router.use(...protectOrganization);
router.get('/', controller.listRegistrations);
router.get('/stats', controller.getStats);
router.get('/export', controller.exportRegistrations);  // must come before /:regId
router.get('/:regId', controller.getRegistration);

module.exports = router;

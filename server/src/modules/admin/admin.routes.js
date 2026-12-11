const router = require('express').Router();
const { protectAdmin } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { orgStatusSchema, takeDownSchema } = require('./admin.schema');
const controller = require('./admin.controller');

router.use(...protectAdmin);

router.get('/me', controller.getMe);
router.get('/overview', controller.getOverview);
router.get('/organizations', controller.listOrganizations);
router.patch('/organizations/:id/status', validate(orgStatusSchema), controller.updateOrganizationStatus);
router.get('/events', controller.listEvents);
router.patch('/events/:id/takedown', validate(takeDownSchema), controller.takeDownEvent);
router.patch('/events/:id/restore', controller.restoreEvent);

module.exports = router;

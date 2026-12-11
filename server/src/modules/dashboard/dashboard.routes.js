const router = require('express').Router();
const { protectOrganization } = require('../../middleware/auth');
const controller = require('./dashboard.controller');

router.get('/', ...protectOrganization, controller.getDashboard);

module.exports = router;

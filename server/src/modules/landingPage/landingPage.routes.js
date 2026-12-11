const { Router } = require('express');
const { protectOrganization } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { landingPageSchema } = require('./landingPage.schema');
const controller = require('./landingPage.controller');

// mergeParams lets this router read :id from the parent path
const router = Router({ mergeParams: true });

router.use(...protectOrganization);
router.get('/', controller.getLandingPage);
router.put('/', validate(landingPageSchema), controller.updateLandingPage);

module.exports = router;

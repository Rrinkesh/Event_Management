const { Router } = require('express');
const { protectOrganization } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { formSchema } = require('./form.schema');
const controller = require('./form.controller');

const router = Router({ mergeParams: true });

router.use(...protectOrganization);
router.get('/', controller.getForm);
router.put('/', validate(formSchema), controller.updateForm);

module.exports = router;

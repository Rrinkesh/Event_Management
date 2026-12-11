const { Router } = require('express');
const { protectOrganization } = require('../../middleware/auth');
const validate = require('../../middleware/validate');
const { ticketsSchema } = require('./ticket.schema');
const controller = require('./ticket.controller');

const router = Router({ mergeParams: true });

router.use(...protectOrganization);
router.get('/', controller.getTickets);
router.put('/', validate(ticketsSchema), controller.updateTickets);

module.exports = router;

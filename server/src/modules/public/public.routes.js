const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const validate = require('../../middleware/validate');
const { z } = require('zod');
const controller = require('./public.controller');

// Stop bots from spamming registrations
const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
});

const publicRegisterSchema = z.object({
  ticketId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Choose a ticket'),
  answers: z.record(z.string(), z.any()).default({}),
});

router.get('/events', controller.listPublicEvents);
router.get('/events/:slug', controller.getPublicEvent);
router.post('/events/:slug/register', registerLimiter, validate(publicRegisterSchema), controller.registerForEvent);

module.exports = router;

const { z } = require('zod');

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name is too short').max(120),
  email: z.string().trim().toLowerCase().email('Invalid email'),
  phone: z.string().trim().regex(/^\+?[0-9]{8,15}$/, 'Invalid phone number'),
  description: z.string().trim().max(1000).optional().default(''),
});

module.exports = { registerSchema };

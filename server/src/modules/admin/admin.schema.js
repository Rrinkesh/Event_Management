const { z } = require('zod');

const orgStatusSchema = z.object({
  isActive: z.boolean(),
});

const takeDownSchema = z.object({
  reason: z.string().trim().max(300).optional().default(''),
});

module.exports = { orgStatusSchema, takeDownSchema };

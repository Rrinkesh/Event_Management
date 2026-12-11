const { z } = require('zod');

const updateOrganizationSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  phone: z.string().trim().regex(/^\+?[0-9]{8,15}$/).optional(),
  description: z.string().trim().max(1000).optional(),
});

module.exports = { updateOrganizationSchema };

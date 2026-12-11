const { z } = require('zod');

const FIELD_TYPES = ['short_text', 'long_text', 'email', 'phone', 'number', 'dropdown', 'radio', 'checkbox', 'date'];
const OPTION_TYPES = ['dropdown', 'radio', 'checkbox'];

const formFieldSchema = z.object({
  key: z.string().regex(/^[a-z][a-z0-9_]{1,40}$/, 'Use lowercase letters, numbers and underscores'),
  label: z.string().trim().min(1).max(120),
  type: z.enum(FIELD_TYPES),
  required: z.boolean().default(false),
  placeholder: z.string().trim().max(120).default(''),
  options: z.array(z.string().trim().min(1).max(100)).max(50).default([]),
  validation: z.object({
    minLength: z.number().int().min(0).optional(),
    maxLength: z.number().int().min(0).optional(),
    min: z.number().optional(),
    max: z.number().optional(),
  }).default({}),
}).superRefine((field, ctx) => {
  if (OPTION_TYPES.includes(field.type) && field.options.length === 0) {
    ctx.addIssue({ code: 'custom', path: ['options'], message: 'Add at least one option' });
  }
});

const formSchema = z.object({
  fields: z.array(formFieldSchema)
    .min(1)
    .max(30)
    .refine((fields) => new Set(fields.map((f) => f.key)).size === fields.length, 'Field keys must be unique')
    .refine((fields) => fields.some((f) => f.type === 'email'), 'The form must include an email field'),
});

module.exports = { formSchema, OPTION_TYPES };

const { z } = require('zod');

const SECTION_TYPES = ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'];
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a hex color like #4f46e5');

const sectionSchema = z.object({
  type: z.enum(SECTION_TYPES),
  title: z.string().trim().max(120).default(''),
  isVisible: z.boolean().default(true),
  // Shape depends on type, for example:
  // about: { text }   schedule: { items: [{ time, title, speaker }] }
  // faqs: { items: [{ question, answer }] }   venue: { address, mapUrl }
  content: z.any().default({}),
});

const landingPageSchema = z.object({
  template: z.enum(['classic', 'modern']).default('classic'),
  theme: z.object({
    primaryColor: hexColor.default('#4f46e5'),
    backgroundColor: hexColor.default('#ffffff'),
    fontFamily: z.enum(['Inter', 'Poppins', 'Roboto', 'Merriweather']).default('Inter'),
  }).default({}),
  headline: z.string().trim().max(150).default(''),
  subheadline: z.string().trim().max(250).default(''),
  highlights: z.array(z.string().trim().max(200)).max(10).default([]),
  sections: z.array(sectionSchema).max(10),
});

module.exports = { landingPageSchema };

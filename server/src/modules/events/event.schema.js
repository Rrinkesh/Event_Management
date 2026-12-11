const { z } = require('zod');

const EVENT_CATEGORIES = ['Technology', 'Music', 'Business', 'Education', 'Sports', 'Arts', 'Other'];

const eventFields = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().max(5000).default(''),
  category: z.enum(EVENT_CATEGORIES),
  startsAt: z.coerce.date(),
  endsAt: z.coerce.date(),
  mode: z.enum(['online', 'offline']),
  venue: z.object({
    name: z.string().trim().max(200).default(''),
    address: z.string().trim().max(500).default(''),
    meetingUrl: z.string().url().or(z.literal('')).default(''),
  }).default({}),
  organizer: z.object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email(),
    phone: z.string().trim().min(8).max(20),
  }),
  contact: z.object({
    email: z.string().trim().email(),
    phone: z.string().trim().min(8).max(20),
  }),
  maxRegistrations: z.number().int().min(1).max(100000),
  registrationOpensAt: z.coerce.date(),
  registrationClosesAt: z.coerce.date(),
});

// Date rules apply on create. On update, the controller re-checks them.
const createEventSchema = eventFields.superRefine((data, ctx) => {
  if (data.endsAt <= data.startsAt) {
    ctx.addIssue({ code: 'custom', path: ['endsAt'], message: 'End must be after start' });
  }
  if (data.registrationOpensAt >= data.registrationClosesAt) {
    ctx.addIssue({ code: 'custom', path: ['registrationClosesAt'], message: 'Registration must close after it opens' });
  }
  if (data.registrationClosesAt > data.endsAt) {
    ctx.addIssue({ code: 'custom', path: ['registrationClosesAt'], message: 'Registration cannot close after the event ends' });
  }
});

const updateEventSchema = eventFields.partial();

const statusSchema = z.object({
  action: z.enum(['publish', 'unpublish', 'close', 'cancel']),
});

module.exports = { EVENT_CATEGORIES, createEventSchema, updateEventSchema, statusSchema };

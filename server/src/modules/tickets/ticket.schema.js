const { z } = require('zod');

const ticketSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/).optional(), // present for existing tickets
  name: z.string().trim().min(2).max(60),
  description: z.string().trim().max(300).default(''),
  quantity: z.number().int().min(1).max(100000),
});

const ticketsSchema = z.object({
  tickets: z.array(ticketSchema).max(10)
    .refine(
      (tickets) => new Set(tickets.map((t) => t.name.toLowerCase())).size === tickets.length,
      'Ticket names must be unique'
    ),
});

module.exports = { ticketsSchema };

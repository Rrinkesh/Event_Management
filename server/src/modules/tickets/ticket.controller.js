const ApiError = require('../../utils/ApiError');
const asyncHandler = require('../../utils/asyncHandler');
const { findOwnedEvent } = require('../events/event.service');

// Ticket Categories: reads or replaces ticket tiers while protecting tiers that already have sales
exports.getTickets = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  res.json({ success: true, data: event.tickets });
});

exports.updateTickets = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  const existing = new Map(event.tickets.map((t) => [t._id.toString(), t]));
  const keptIds = new Set(req.body.tickets.map((t) => t.id).filter(Boolean));

  // A ticket with sales can't be deleted, or its registrations would lose their category
  const removedWithSales = event.tickets.find((t) => !keptIds.has(t._id.toString()) && t.sold > 0);
  if (removedWithSales) {
    throw new ApiError(409, `"${removedWithSales.name}" has registrations and cannot be removed`);
  }

  event.tickets = req.body.tickets.map((input) => {
    const previous = input.id ? existing.get(input.id) : undefined;
    const sold = previous ? previous.sold : 0;

    if (input.quantity < sold) {
      throw new ApiError(400, `"${input.name}" cannot be lower than ${sold} (already sold)`);
    }

    return {
      _id: previous ? previous._id : undefined, // undefined makes Mongoose create a new id
      name: input.name,
      description: input.description,
      quantity: input.quantity,
      sold,
      remaining: input.quantity - sold,
    };
  });

  await event.save();
  res.json({ success: true, data: event.tickets });
});

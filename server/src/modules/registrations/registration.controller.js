const ApiError = require('../../utils/ApiError');
const Registration = require('./Registration.model');
const asyncHandler = require('../../utils/asyncHandler');
const { findOwnedEvent, seatsLeft } = require('../events/event.service');
const { escapeRegex } = require('../../utils/regex');

function buildFilter(eventId, query) {
  const filter = { event: eventId };

  if (query.search) {
    const pattern = new RegExp(escapeRegex(String(query.search).slice(0, 100)), 'i');
    filter.$or = [{ name: pattern }, { email: pattern }, { phone: pattern }];
  }
  if (query.ticketId) filter.ticketId = query.ticketId;
  if (query.from || query.to) {
    filter.createdAt = {};
    if (query.from) filter.createdAt.$gte = new Date(query.from);
    if (query.to) filter.createdAt.$lte = new Date(query.to);
  }
  return filter;
}

// GET /api/events/:id/registrations?search=&ticketId=&from=&to=&page=&limit=
exports.listRegistrations = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  const page = Math.max(1, parseInt(req.query.page, 10) || 1);
  const limit = Math.min(100, parseInt(req.query.limit, 10) || 20);
  const filter = buildFilter(event._id, req.query);

  const [items, total] = await Promise.all([
    Registration.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Registration.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  });
});

exports.getRegistration = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  const registration = await Registration.findOne({ _id: req.params.regId, event: event._id }).lean();
  if (!registration) throw new ApiError(404, 'Registration not found');
  res.json({ success: true, data: registration });
});

// Escapes cells that spreadsheets would run as formulas (CSV injection)
const csvCell = (value) => {
  let text = Array.isArray(value) ? value.join('; ') : value == null ? '' : String(value);
  if (/^[=\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
};

// GET /api/events/:id/registrations/export
exports.exportRegistrations = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  const fields = [...event.formFields].sort((a, b) => a.order - b.order);

  const registrations = await Registration.find({ event: event._id }).sort({ createdAt: 1 }).lean();

  const header = ['Registration ID', 'Ticket', 'Registered At', ...fields.map((f) => f.label)];
  const rows = registrations.map((r) => [
    r.registrationId,
    r.ticketName,
    r.createdAt.toISOString(),
    ...fields.map((f) => r.answers?.[f.key]),
  ]);

  const csv = [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename="${event.slug}-participants.csv"`);
  res.send(csv);
});

// GET /api/events/:id/registrations/stats
exports.getStats = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);

  const perDay = await Registration.aggregate([
    { $match: { event: event._id } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
    { $sort: { _id: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      totalRegistrations: event.registrationCount,
      maxRegistrations: event.maxRegistrations,
      seatsLeft: seatsLeft(event),
      perTicket: event.tickets.map((t) => ({
        id: t._id,
        name: t.name,
        quantity: t.quantity,
        registered: t.sold,
        remaining: t.remaining,
      })),
      registrationsOverTime: perDay.map((d) => ({ date: d._id, count: d.count })),
    },
  });
});

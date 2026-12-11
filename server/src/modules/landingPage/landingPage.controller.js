const asyncHandler = require('../../utils/asyncHandler');
const { findOwnedEvent } = require('../events/event.service');

// Landing Page Builder: reads or replaces the embedded landingPage JSON and saves section order
exports.getLandingPage = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  res.json({ success: true, data: event.landingPage });
});

exports.updateLandingPage = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);

  event.landingPage = {
    ...req.body,
    sections: req.body.sections.map((section, index) => ({ ...section, order: index })),
  };

  await event.save();
  res.json({ success: true, data: event.landingPage });
});

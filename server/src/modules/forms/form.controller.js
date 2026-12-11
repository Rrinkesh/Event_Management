const asyncHandler = require('../../utils/asyncHandler');
const { findOwnedEvent } = require('../events/event.service');
const { OPTION_TYPES } = require('./form.schema');

// Dynamic Form Builder: reads or saves custom registration fields with display order
exports.getForm = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);
  res.json({ success: true, data: event.formFields });
});

exports.updateForm = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.params.id, req.org._id);

  event.formFields = req.body.fields.map((field, index) => ({
    ...field,
    order: index,
    // Options only make sense for dropdown, radio and checkbox
    options: OPTION_TYPES.includes(field.type) ? field.options : [],
  }));

  await event.save();
  res.json({ success: true, data: event.formFields });
});

const router = require('express').Router();
const { protectOrganization } = require('../../middleware/auth');
const { uploadEventMedia } = require('../../middleware/upload');
const validate = require('../../middleware/validate');
const { createEventSchema, updateEventSchema, statusSchema } = require('./event.schema');
const controller = require('./event.controller');

router.get('/', ...protectOrganization, controller.listEvents);
router.post('/', ...protectOrganization, validate(createEventSchema), controller.createEvent);

router.get('/:id', ...protectOrganization, controller.getEvent);
router.patch('/:id', ...protectOrganization, validate(updateEventSchema), controller.updateEvent);
router.delete('/:id', ...protectOrganization, controller.deleteEvent);

router.patch('/:id/status', ...protectOrganization, validate(statusSchema), controller.changeStatus);
router.post(
  '/:id/media',
  ...protectOrganization,
  uploadEventMedia.fields([{ name: 'banner', maxCount: 1 }, { name: 'logo', maxCount: 1 }]),
  controller.uploadMedia
);

module.exports = router;

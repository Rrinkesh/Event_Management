const mongoose = require('mongoose');
const { Schema } = mongoose;

const sectionSchema = new Schema({
  type: {
    type: String,
    required: true,
    enum: ['about', 'schedule', 'speakers', 'sponsors', 'venue', 'faqs', 'contact'],
  },
  title: { type: String, default: '' },
  content: { type: Schema.Types.Mixed, default: {} }, // shape depends on section type
  isVisible: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, { _id: false });

const formFieldSchema = new Schema({
  key: { type: String, required: true },
  label: { type: String, required: true },
  type: {
    type: String,
    required: true,
    enum: ['short_text', 'long_text', 'email', 'phone', 'number', 'dropdown', 'radio', 'checkbox', 'date'],
  },
  required: { type: Boolean, default: false },
  placeholder: { type: String, default: '' },
  options: { type: [String], default: [] },
  validation: {
    minLength: Number,
    maxLength: Number,
    min: Number,
    max: Number,
  },
  order: { type: Number, default: 0 },
});

const ticketSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  sold: { type: Number, default: 0, min: 0 },
  remaining: { type: Number, required: true, min: 0 },
});

const eventSchema = new Schema(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    description: { type: String, default: '' },
    category: { type: String, required: true },

    startsAt: { type: Date, required: true },
    endsAt: { type: Date, required: true },
    mode: { type: String, enum: ['online', 'offline'], required: true },
    venue: { name: String, address: String, meetingUrl: String },
    organizer: { name: String, email: String, phone: String },
    contact: { email: String, phone: String },

    bannerUrl: String,
    bannerType: { type: String, enum: ['image', 'video'], default: 'image' },
    logoUrl: String,

    maxRegistrations: { type: Number, required: true, min: 1 },
    registrationOpensAt: { type: Date, required: true },
    registrationClosesAt: { type: Date, required: true },
    registrationCount: { type: Number, default: 0, min: 0 },

    status: {
      type: String,
      enum: ['draft', 'published', 'unpublished', 'closed', 'cancelled', 'taken_down'],
      default: 'draft',
      index: true,
    },
    moderationNote: { type: String, default: '' },

    landingPage: {
      template: { type: String, enum: ['classic', 'modern'], default: 'classic' },
      theme: {
        primaryColor: { type: String, default: '#4f46e5' },
        backgroundColor: { type: String, default: '#ffffff' },
        fontFamily: { type: String, default: 'Inter' },
      },
      headline: { type: String, default: '' },
      subheadline: { type: String, default: '' },
      highlights: { type: [String], default: [] },
      sections: { type: [sectionSchema], default: [] },
    },

    formFields: { type: [formFieldSchema], default: [] },
    tickets: { type: [ticketSchema], default: [] },
  },
  { timestamps: true }
);

eventSchema.index({ organization: 1, startsAt: -1 });

module.exports = mongoose.model('Event', eventSchema);

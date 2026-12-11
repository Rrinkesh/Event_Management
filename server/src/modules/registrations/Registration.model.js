const mongoose = require('mongoose');
const { Schema } = mongoose;

const registrationSchema = new Schema(
  {
    registrationId: { type: String, required: true, unique: true }, // e.g. REG-7F3A9C21
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true, index: true },

    ticketId: { type: Schema.Types.ObjectId, required: true },
    ticketName: { type: String, required: true },

    // Copied out of `answers` so search and export are simple
    name: { type: String, default: '' },
    email: { type: String, required: true, lowercase: true },
    phone: { type: String, default: '' },

    answers: { type: Map, of: Schema.Types.Mixed, default: {} }, // keyed by form field key
  },
  { timestamps: true }
);

// One registration per email per event. The database enforces this under concurrency.
registrationSchema.index({ event: 1, email: 1 }, { unique: true });
registrationSchema.index({ event: 1, createdAt: -1 });

module.exports = mongoose.model('Registration', registrationSchema);

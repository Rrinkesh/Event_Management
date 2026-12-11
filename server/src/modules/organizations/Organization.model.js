const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    firebaseUid: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true },
    description: { type: String, default: '', maxlength: 1000 },
    logoUrl: String,
    isActive: { type: Boolean, default: true }, // admin panel toggles this (bonus)
  },
  { timestamps: true }
);

module.exports = mongoose.model('Organization', organizationSchema);

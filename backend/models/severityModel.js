const mongoose = require('mongoose');

const severitySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    color: {
      type: String,
      enum: ['emerald', 'yellow', 'orange', 'red', 'sky', 'violet'],
      default: 'emerald',
    },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Severity', severitySchema);

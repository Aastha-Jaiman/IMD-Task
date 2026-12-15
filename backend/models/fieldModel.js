const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 60 },
    key: { type: String, required: true, unique: true, lowercase: true, trim: true },
    type: {
      type: String,
      enum: ['text', 'textarea', 'select', 'number', 'date'],
      default: 'text',
    },
    placeholder: { type: String, trim: true, maxlength: 120, default: '' },
    options: { type: [String], default: [] },
    required: { type: Boolean, default: false },
    showInCarousel: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('DynamicField', fieldSchema);

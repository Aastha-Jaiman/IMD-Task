const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 50 },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    color: {
      type: String,
      enum: ['amber', 'slate', 'sky', 'rose', 'indigo', 'emerald', 'violet', 'orange', 'cyan', 'teal'],
      default: 'sky',
    },
    icon: {
      type: String,
      trim: true,
      default: 'sparkles',
    },
    description: { type: String, trim: true, maxlength: 160, default: '' },
    isActive: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);

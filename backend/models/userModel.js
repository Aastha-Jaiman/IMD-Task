const mongoose = require('mongoose');

const permissionsSchema = new mongoose.Schema(
  {
    canUpload: { type: Boolean, default: true },
    canViewGallery: { type: Boolean, default: true },
    canDeleteOwnImages: { type: Boolean, default: true },
    canDeleteAnyImages: { type: Boolean, default: false },
    canManageCategories: { type: Boolean, default: false },
    canManageFields: { type: Boolean, default: false },
    canApproveUsers: { type: Boolean, default: false },
    canManageUsers: { type: Boolean, default: false },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      validate: {
        validator: function (email) {
          return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
        },
        message: 'Please enter a valid email address',
      },
    },
    password: { type: String, required: true },
    role: {
      type: String,
      enum: ['admin', 'user'],
      default: 'user',
    },
    permissions: {
      type: permissionsSchema,
      default: () => ({}),
    },
    isApproved: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    otp: String,
    otpExpires: Date,
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);

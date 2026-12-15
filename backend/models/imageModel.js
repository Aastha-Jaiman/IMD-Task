const mongoose = require("mongoose");

const imageSchema = new mongoose.Schema({
  imageUrl: {
    type: String,
    required: true,
  },
  cloudinaryId: {
    type: String,
    default: null,
  },
  title: {
    type: String,
    trim: true,
    maxlength: 120,
    default: "",
  },
  severity: {
    type: String,
    trim: true,
    lowercase: true,
    default: "normal",
  },
  category: {
    type: String,
    trim: true,
    lowercase: true,
    required: true,
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  createdAt: {
    type: Date,
    default: Date.now,
    expires: 86400, // Auto-delete after 24 hrs (86400 seconds)
  },
});

module.exports = mongoose.model("Image", imageSchema);

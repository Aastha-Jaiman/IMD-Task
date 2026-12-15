const { uploadOnCloudinary, deleteFromCloudinary } = require("../utils/cloudinary");
const Image = require("../models/imageModel");
const { getEffectivePermissions } = require("../utils/permissions");

// Upload images (file or single URL) with dynamic category
exports.uploadImages = async (req, res) => {
  try {
    const { category, imageUrl } = req.body;

    if (!category || !category.trim()) {
      return res.status(400).json({ msg: "Please select a weather category." });
    }

    const normalizedCategory = category.trim().toLowerCase();

    if (!req.files?.length && !imageUrl) {
      return res.status(400).json({ msg: "Please provide file(s) or one image URL." });
    }

    const uploadedImages = [];

    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const result = await uploadOnCloudinary(file.path);
        if (result) {
          uploadedImages.push({
            imageUrl: result.secure_url,
            cloudinaryId: result.public_id,
            category: normalizedCategory,
            uploadedBy: req.user.id,
          });
        }
      }
    }

    if (imageUrl && imageUrl.trim()) {
      const trimmedUrl = imageUrl.trim();
      try {
        const parsed = new URL(trimmedUrl);
        if (!["http:", "https:"].includes(parsed.protocol)) {
          return res.status(400).json({ msg: "Image URL must start with http:// or https://" });
        }
      } catch {
        return res.status(400).json({ msg: "Invalid image URL format." });
      }

      uploadedImages.push({
        imageUrl: trimmedUrl,
        category: normalizedCategory,
        uploadedBy: req.user.id,
      });
    }

    if (uploadedImages.length === 0) {
      return res.status(500).json({ msg: "Image upload to storage failed. Please try again." });
    }

    const saved = await Image.insertMany(uploadedImages);

    return res.status(201).json({
      msg: "Images uploaded successfully",
      images: saved,
    });
  } catch (err) {
    console.error("❌ Upload Error:", err);
    return res.status(500).json({ msg: "Upload failed", error: err.message });
  }
};

// Get all images (public)
exports.getAllImages = async (req, res) => {
  try {
    const images = await Image.find()
      .populate("uploadedBy", "name email role")
      .sort({ createdAt: -1 });

    return res.json(images);
  } catch (err) {
    console.error("❌ Get Images Error:", err);
    return res.status(500).json({ msg: err.message });
  }
};

// Delete image by ID (permission-based: canDeleteAnyImages or owner with canDeleteOwnImages)
exports.deleteImageByid = async (req, res) => {
  try {
    const { id } = req.params;
    const image = await Image.findById(id);

    if (!image) {
      return res.status(404).json({ msg: "Image not found" });
    }

    const perms = getEffectivePermissions(req.user);
    const isOwner = image.uploadedBy && image.uploadedBy.toString() === req.user._id.toString();
    const allowed =
      req.user.role === "admin" ||
      perms.canDeleteAnyImages ||
      (isOwner && perms.canDeleteOwnImages);

    if (!allowed) {
      return res.status(403).json({ msg: "You do not have permission to delete this image." });
    }

    if (image.cloudinaryId) {
      await deleteFromCloudinary(image.cloudinaryId);
    }

    await Image.findByIdAndDelete(id);
    return res.status(200).json({ msg: "Image deleted successfully" });
  } catch (error) {
    console.error("❌ Delete Error:", error);
    return res.status(500).json({ msg: "Internal Server Error" });
  }
};

// Delete all images (requires admin or canDeleteAnyImages)
exports.deleteAllImages = async (req, res) => {
  try {
    const images = await Image.find({});

    for (const image of images) {
      if (image.cloudinaryId) {
        await deleteFromCloudinary(image.cloudinaryId);
      }
    }

    await Image.deleteMany({});
    return res.status(200).json({ msg: "All images deleted successfully" });
  } catch (err) {
    console.error("❌ Delete All Error:", err.stack || err.message || err);
    return res.status(500).json({ msg: "Failed to delete all images" });
  }
};

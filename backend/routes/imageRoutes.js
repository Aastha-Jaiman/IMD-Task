const express = require("express");
const router = express.Router();
const {
  uploadImages,
  getAllImages,
  deleteImageByid,
  deleteAllImages,
} = require("../controllers/imageController");
const upload = require("../middleware/multer");
const { protect, requirePermission } = require("../middleware/authMiddleware");

// Users with canUpload permission can upload up to 10 images
router.post(
  "/upload",
  protect,
  requirePermission("canUpload"),
  upload.array("images", 10),
  uploadImages
);

// Public can view live weather images
router.get("/all", getAllImages);

// Permission-protected deletions
router.delete("/all", protect, requirePermission("canDeleteAnyImages"), deleteAllImages);
router.delete("/:id", protect, deleteImageByid);

module.exports = router;

const cron = require("node-cron");
const Image = require("../models/imageModel");
const { deleteFromCloudinary } = require("../utils/cloudinary");


cron.schedule("* * * * *", async () => {
  console.log("⏱️ Cron is running at", new Date().toLocaleString());

  try {
    const expiredImages = await Image.find({
      // createdAt: { $lte: new Date(Date.now() - 1 * 60 * 1000) }
      createdAt: { $lte: new Date(Date.now() - 24 * 60 * 60 * 1000) }

    });

    console.log("Found", expiredImages.length, "expired images");

    for (const img of expiredImages) {
      const publicId = img.cloudinaryId || extractPublicId(img.imageUrl);
      if (publicId) {
        await deleteFromCloudinary(publicId);
      }

      await Image.findByIdAndDelete(img._id);
    }

    if (expiredImages.length > 0) {
      console.log(`${expiredImages.length} image(s) auto-deleted (older than 24 hrs).`);
    }

  } catch (err) {
    console.error("Cron deletion error:", err);
  }
});

function extractPublicId(url) {
  try {
    if (!url || !url.includes("res.cloudinary.com")) return null;
    const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^.]+$/);
    return match ? match[1] : null;
  } catch (err) {
    console.error("❌ Failed to extract public_id from URL:", url);
    return null;
  }
}

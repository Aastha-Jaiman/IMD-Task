// const cloudinary = require("cloudinary").v2;
// const dotenv = require("dotenv");
// dotenv.config();

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// module.exports = cloudinary;



// // cloudinary.js
// const cloudinary = require("cloudinary").v2;
// const dotenv = require("dotenv");
// dotenv.config();

// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// module.exports = async function deleteFromCloudinary(publicId) {
//   try {
//     const result = await cloudinary.uploader.destroy(publicId);
//     console.log(`✅ Deleted from Cloudinary: ${publicId}`);
//     return result;
//   } catch (error) {
//     console.error(`❌ Cloudinary deletion failed:`, error.message);
//     throw error;
//   }
// };


const cloudinary = require("cloudinary").v2;
const fs = require("fs");
const path = require("path");
require('dotenv').config({ path: path.join(__dirname, '../.env') });

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});
console.log("✅ Cloudinary Configured:", Boolean(process.env.CLOUDINARY_CLOUD_NAME));

const uploadOnCloudinary = async (localFilePath) => {
    try {
        if (!localFilePath || !fs.existsSync(localFilePath)) {
            throw new Error("File not found at the specified path");
        }

        const response = await cloudinary.uploader.upload(localFilePath, {
            resource_type: "auto",
            folder: "imd-jaipur/images",
            public_id: `weather-item-${Date.now()}-${Math.round(Math.random() * 1e4)}`,
        });

        console.log("✅ File uploaded successfully:", response.url);
        if (fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return response;

    } catch (error) {
        console.error("❌ Upload error:", error);
        if (localFilePath && fs.existsSync(localFilePath)) {
            fs.unlinkSync(localFilePath);
        }
        return null;
    }
};

const deleteFromCloudinary = async (public_id) => {
    if (!public_id) return false;
    try {
        await cloudinary.uploader.destroy(public_id);
        console.log(`✅ Deleted from Cloudinary: ${public_id}`);
        return true;
    } catch (error) {
        console.error("❌ Cloudinary deletion error:", error.message);
        return false;
    }
};

module.exports = { uploadOnCloudinary, deleteFromCloudinary };

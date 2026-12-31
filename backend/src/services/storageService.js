const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const env = require('../config/env');

/**
 * Uploads a bus image to Cloudinary if configured, otherwise serves from local /uploads/buses/.
 * Identity documents NEVER pass through this helper — they remain private on disk.
 */
async function storeBusImage(file) {
  if (!file) return null;

  if (env.cloudinary.enabled) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'shipman-tourism/buses',
        resource_type: 'image',
      });
      // Remove local temp file after successful Cloudinary upload
      if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
      return {
        imageUrl: result.secure_url,
        publicId: result.public_id,
      };
    } catch (err) {
      console.error('[CLOUDINARY-UPLOAD-FALLBACK]', err.message);
    }
  }

  return {
    imageUrl: `/uploads/buses/${file.filename}`,
    publicId: null,
  };
}

async function deleteBusImage(publicId) {
  if (!publicId || !env.cloudinary.enabled) return;
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (err) {
    console.error('[CLOUDINARY-DELETE-ERR]', err.message);
  }
}

module.exports = { storeBusImage, deleteBusImage };

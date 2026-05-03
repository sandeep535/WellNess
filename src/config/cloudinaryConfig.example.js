// Copy this file to cloudinaryConfig.js and fill in your credentials
// Get these from: cloudinary.com → Dashboard

export const CLOUDINARY_CONFIG = {
  cloudName:    '<YOUR_CLOUD_NAME>',
  apiKey:       '<YOUR_API_KEY>',
  apiSecret:    '<YOUR_API_SECRET>',
  uploadPreset: 'wellness_docs',
};

export const CLOUDINARY_UPLOAD_URL = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/auto/upload`;

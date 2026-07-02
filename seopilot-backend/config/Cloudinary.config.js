import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * @uploadToCloudinary
 * Streams an in-memory buffer (from multer) straight to Cloudinary.
 * Resolves with the full Cloudinary result ({ secure_url, public_id, ... }).
 */
export const uploadToCloudinary = (buffer, folder = 'rankpilot/projects') => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            { folder, resource_type: 'image' },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(buffer);
    });
};

/**
 * @deleteFromCloudinary
 * Removes an asset by its public id (best-effort on project delete).
 */
export const deleteFromCloudinary = (publicId) => {
    return cloudinary.uploader.destroy(publicId);
};

export default cloudinary;

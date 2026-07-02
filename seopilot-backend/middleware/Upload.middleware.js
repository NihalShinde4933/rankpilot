import multer from 'multer';

/**
 * @Upload
 * Keeps the file in memory so we can stream the buffer to Cloudinary
 * without touching the local disk. 5MB cap, images only.
 */
const storage = multer.memoryStorage();

export const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        if (file.mimetype.startsWith('image/')) {
            cb(null, true);
        } else {
            cb(new Error('Only image uploads are allowed.'));
        }
    }
});

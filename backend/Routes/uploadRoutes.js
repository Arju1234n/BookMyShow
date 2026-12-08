const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v2: cloudinary } = require('cloudinary');
const { adminProtect } = require('../middleware/authMiddleware');

const ALLOWED_MIME_TYPES = new Set([
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
]);

const upload = multer({
    storage: multer.memoryStorage(),
    fileFilter: (req, file, cb) => {
        if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error('Invalid file type. Only JPEG, PNG, WEBP, and GIF images are allowed.'), false);
        }
    },
    limits: {
        fileSize: 1024 * 1024 * 5, // 5MB limit
    },
});

const isCloudinaryConfigured = () =>
    Boolean(
        process.env.CLOUDINARY_URL ||
        (process.env.CLOUDINARY_CLOUD_NAME &&
            process.env.CLOUDINARY_API_KEY &&
            process.env.CLOUDINARY_API_SECRET)
    );

const uploadToCloudinary = (buffer) => {
    if (
        process.env.CLOUDINARY_CLOUD_NAME &&
        process.env.CLOUDINARY_API_KEY &&
        process.env.CLOUDINARY_API_SECRET
    ) {
        cloudinary.config({
            cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
            api_key: process.env.CLOUDINARY_API_KEY,
            api_secret: process.env.CLOUDINARY_API_SECRET,
        });
    }

    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder: 'cinebook/posters',
                resource_type: 'image',
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );
        stream.end(buffer);
    });
};

const saveLocally = async (file) => {
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    await fs.promises.mkdir(uploadsDir, { recursive: true });
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
    const filename = `poster-${Date.now()}-${Math.round(Math.random() * 1e9)}${safeExt}`;
    await fs.promises.writeFile(path.join(uploadsDir, filename), file.buffer);
    return `/uploads/${filename}`;
};

router.post('/', adminProtect, upload.single('poster'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Please upload an image file' });
        }

        if (isCloudinaryConfigured()) {
            const result = await uploadToCloudinary(req.file.buffer);
            return res.status(200).json({
                message: 'Image uploaded successfully',
                imageUrl: result.secure_url,
                provider: 'cloudinary',
            });
        }

        if (!process.env.VERCEL) {
            const imageUrl = await saveLocally(req.file);
            return res.status(200).json({
                message: 'Image uploaded successfully',
                imageUrl,
                provider: 'local',
            });
        }

        return res.status(503).json({
            error: 'Image upload requires Cloudinary configuration on serverless deployments (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET).',
        });
    } catch (error) {
        console.error('Upload error:', error.message);
        return res.status(500).json({ error: 'Failed to upload image' });
    }
});

module.exports = router;

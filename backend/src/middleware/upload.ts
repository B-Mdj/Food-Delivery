import multer from "multer";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

// Serverless deployments (Vercel) get a fresh, read-only filesystem per
// invocation, so uploads are kept in memory here and handed off to Vercel
// Blob storage in the controller instead of being written to local disk.
export const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
        if (!ALLOWED_TYPES.has(file.mimetype)) {
            cb(new Error("Only JPG, PNG, WEBP or GIF images are allowed"));
            return;
        }
        cb(null, true);
    },
});

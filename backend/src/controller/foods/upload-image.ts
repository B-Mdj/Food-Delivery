import type { RequestHandler } from "express";
import crypto from "node:crypto";
import path from "node:path";
import { put } from "@vercel/blob";
import { HttpError } from "../../middleware/error-handler.js";

export const uploadImage: RequestHandler = async (req, res) => {
    if (!req.file) {
        throw new HttpError(400, "No image file was provided");
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    const pathname = `dishes/${crypto.randomBytes(16).toString("hex")}${ext}`;

    const blob = await put(pathname, req.file.buffer, {
        access: "public",
        contentType: req.file.mimetype,
    });

    res.status(201).json({ url: blob.url });
}

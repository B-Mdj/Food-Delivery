import type { RequestHandler } from "express";
import { HttpError } from "../../middleware/error-handler.js";

export const uploadImage: RequestHandler = (req, res) => {
    if (!req.file) {
        throw new HttpError(400, "No image file was provided");
    }

    res.status(201).json({ url: `/uploads/${req.file.filename}` });
}

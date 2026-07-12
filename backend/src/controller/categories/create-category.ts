import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

function slugify(label: string) {
    return label
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "category";
}

export const createCategory: RequestHandler = async (req, res) => {
    const { label } = req.body ?? {};

    if (!label || !String(label).trim()) {
        throw new HttpError(400, "Category name is required");
    }

    const key = slugify(String(label));

    const existing = await prisma.category.findUnique({ where: { key } });
    if (existing) {
        throw new HttpError(409, "Category already exists");
    }

    const category = await prisma.category.create({ data: { key, label: String(label).trim() } });
    res.status(201).json(category)
}

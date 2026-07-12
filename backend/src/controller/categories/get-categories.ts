import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";

export const getCategories: RequestHandler = async (_req, res) => {
    const categories = await prisma.category.findMany({ orderBy: { createdAt: "asc" } });
    res.status(200).json(categories)
}

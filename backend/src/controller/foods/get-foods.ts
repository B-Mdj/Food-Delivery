import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";

export const getFoods: RequestHandler = async (req, res) => {
    const { category } = req.query;

    const where = category && category !== "all"
        ? { category: String(category).trim().toLowerCase() }
        : {};

    const foods = await prisma.food.findMany({ where, orderBy: { createdAt: "asc" } });
    res.status(200).json(foods)
}

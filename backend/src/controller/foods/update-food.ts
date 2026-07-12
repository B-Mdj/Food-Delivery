import type { RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

export const updateFood: RequestHandler = async (req, res) => {
    const { id } = req.params;
    const { name, price, description, image, category } = req.body ?? {};

    const data: Record<string, unknown> = {};
    if (name !== undefined) data.name = name;
    if (description !== undefined) data.description = description;
    if (image !== undefined) data.image = image;
    if (category !== undefined) data.category = String(category).trim().toLowerCase();

    if (price !== undefined) {
        const priceNum = Number(price);
        if (Number.isNaN(priceNum) || priceNum < 0) {
            throw new HttpError(400, "Price must be a positive number");
        }
        data.price = priceNum;
    }

    try {
        const food = await prisma.food.update({ where: { id: id! }, data });
        res.status(200).json(food)
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            throw new HttpError(404, "Dish not found");
        }
        throw err;
    }
}

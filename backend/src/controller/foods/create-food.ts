import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

export const createFood: RequestHandler = async (req, res) => {
    const { name, price, description, image, category } = req.body ?? {};

    if (!name || price === undefined || !category) {
        throw new HttpError(400, "Name, price and category are required");
    }

    const priceNum = Number(price);
    if (Number.isNaN(priceNum) || priceNum < 0) {
        throw new HttpError(400, "Price must be a positive number");
    }

    const food = await prisma.food.create({
        data: {
            name,
            price: priceNum,
            description: description ?? "",
            image: image ?? "",
            category: String(category).trim().toLowerCase(),
        },
    });

    res.status(201).json(food)
}

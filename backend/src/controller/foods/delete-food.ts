import type { RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

export const deleteFood: RequestHandler = async (req, res) => {
    const { id } = req.params;

    try {
        await prisma.food.delete({ where: { id: id! } });
        res.status(200).json({ message: "Dish deleted" })
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            throw new HttpError(404, "Dish not found");
        }
        throw err;
    }
}

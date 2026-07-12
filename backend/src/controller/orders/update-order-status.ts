import type { RequestHandler } from "express";
import { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

const VALID_STATUSES = ["pending", "preparing", "delivered", "cancelled"];

export const updateOrderStatus: RequestHandler = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body ?? {};

    if (!VALID_STATUSES.includes(status)) {
        throw new HttpError(400, `Status must be one of ${VALID_STATUSES.join(", ")}`);
    }

    try {
        const order = await prisma.order.update({
            where: { id: id! },
            data: { status },
            include: { items: true },
        });
        res.status(200).json(order)
    } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
            throw new HttpError(404, "Order not found");
        }
        throw err;
    }
}

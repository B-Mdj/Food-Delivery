import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";

export const getAllOrders: RequestHandler = async (_req, res) => {
    const orders = await prisma.order.findMany({
        include: {
            items: true,
            user: { select: { name: true, email: true } },
        },
        orderBy: { createdAt: "desc" },
    });
    res.status(200).json(orders)
}

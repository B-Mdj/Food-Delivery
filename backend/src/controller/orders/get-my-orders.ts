import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";

export const getMyOrders: RequestHandler = async (req, res) => {
    const orders = await prisma.order.findMany({
        where: { userId: req.user!.id },
        include: { items: true },
        orderBy: { createdAt: "desc" },
    });
    res.status(200).json(orders)
}

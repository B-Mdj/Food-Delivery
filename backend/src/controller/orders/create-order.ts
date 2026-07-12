import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

type IncomingItem = { foodId: string; quantity: number };

export const createOrder: RequestHandler = async (req, res) => {
    const { items, address } = req.body ?? {};

    if (!Array.isArray(items) || items.length === 0) {
        throw new HttpError(400, "Order must contain at least one item");
    }

    if (!address || !String(address).trim()) {
        throw new HttpError(400, "Delivery address is required");
    }

    const foodIds = (items as IncomingItem[]).map((item) => item.foodId);
    const foods = await prisma.food.findMany({ where: { id: { in: foodIds } } });
    const foodById = new Map(foods.map((food) => [food.id, food]));

    const orderItems = (items as IncomingItem[]).map((item) => {
        const food = foodById.get(item.foodId);
        if (!food) {
            throw new HttpError(400, `Dish ${item.foodId} no longer exists`);
        }
        const quantity = Number(item.quantity);
        if (!Number.isFinite(quantity) || quantity < 1) {
            throw new HttpError(400, `Invalid quantity for ${food.name}`);
        }
        return {
            foodId: food.id,
            name: food.name,
            price: food.price,
            quantity,
        };
    });

    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const order = await prisma.order.create({
        data: {
            userId: req.user!.id,
            address: String(address).trim(),
            total,
            status: "pending",
            items: { create: orderItems },
        },
        include: { items: true },
    });

    res.status(201).json(order)
}

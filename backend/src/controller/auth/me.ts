import type { RequestHandler } from "express";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

export const me: RequestHandler = async (req, res) => {
    if (!req.user) {
        throw new HttpError(401, "Not authenticated");
    }

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) {
        throw new HttpError(404, "User not found");
    }

    res.status(200).json({
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
};

import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { signToken } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error-handler.js";

export const login: RequestHandler = async (req, res) => {
    const { email, password } = req.body ?? {};

    if (!email || !password) {
        throw new HttpError(400, "Email and password are required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    if (!user) {
        throw new HttpError(401, "Invalid email or password");
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
        throw new HttpError(401, "Invalid email or password");
    }

    const token = signToken({ id: user.id, role: user.role as "user" | "admin" });

    res.status(200).json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
};

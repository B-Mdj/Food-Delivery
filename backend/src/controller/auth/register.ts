import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { signToken } from "../../middleware/auth.js";
import { HttpError } from "../../middleware/error-handler.js";

export const register: RequestHandler = async (req, res) => {
    const { name, email, password } = req.body ?? {};

    if (!name || !email || !password) {
        throw new HttpError(400, "Name, email and password are required");
    }

    if (typeof password !== "string" || password.length < 8) {
        throw new HttpError(400, "Password must be at least 8 characters");
    }

    const normalizedEmail = String(email).trim().toLowerCase();

    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing) {
        throw new HttpError(409, "An account with this email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name,
            email: normalizedEmail,
            passwordHash,
            role: "user",
        },
    });

    const token = signToken({ id: user.id, role: user.role as "user" | "admin" });

    res.status(201).json({
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
    });
};

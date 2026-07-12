import type { RequestHandler } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

export const resetPassword: RequestHandler = async (req, res) => {
    const { token, password } = req.body ?? {};

    if (!token || !password) {
        throw new HttpError(400, "Token and new password are required");
    }

    if (typeof password !== "string" || password.length < 8) {
        throw new HttpError(400, "Password must be at least 8 characters");
    }

    const user = await prisma.user.findFirst({
        where: {
            resetToken: token,
            resetTokenExpiry: { gt: new Date() },
        },
    });

    if (!user) {
        throw new HttpError(400, "Reset link is invalid or has expired");
    }

    const passwordHash = await bcrypt.hash(password, 10);
    await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash, resetToken: null, resetTokenExpiry: null },
    });

    res.status(200).json({ message: "Password updated. You can now log in." });
};

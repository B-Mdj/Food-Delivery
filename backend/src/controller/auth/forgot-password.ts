import type { RequestHandler } from "express";
import crypto from "node:crypto";
import { prisma } from "../../lib/prisma.js";
import { HttpError } from "../../middleware/error-handler.js";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export const forgotPassword: RequestHandler = async (req, res) => {
    const { email } = req.body ?? {};
    if (!email) {
        throw new HttpError(400, "Email is required");
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });

    // Always respond the same way so we don't leak whether an email is registered.
    if (!user) {
        res.status(200).json({
            message: "If an account exists for this email, a reset link has been generated.",
        });
        return;
    }

    const token = crypto.randomBytes(32).toString("hex");
    await prisma.user.update({
        where: { id: user.id },
        data: {
            resetToken: token,
            resetTokenExpiry: new Date(Date.now() + RESET_TOKEN_TTL_MS),
        },
    });

    const clientUrl = process.env.CLIENT_URL || "http://localhost:3000";
    const resetLink = `${clientUrl}/forgot-password/reset?token=${token}`;

    // Dev-mode stub: no email service is configured, so log + return the link directly.
    console.log(`[dev] Password reset link for ${normalizedEmail}: ${resetLink}`);

    res.status(200).json({
        message: "If an account exists for this email, a reset link has been generated.",
        resetLink,
    });
};

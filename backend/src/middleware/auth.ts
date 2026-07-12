import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

export type JwtPayload = {
    id: string;
    role: "user" | "admin";
};

declare global {
    namespace Express {
        interface Request {
            user?: JwtPayload;
        }
    }
}

function getSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error("JWT_SECRET is not set");
    return secret;
}

export function signToken(payload: JwtPayload): string {
    return jwt.sign(payload, getSecret(), { expiresIn: "7d" });
}

export const requireAuth: RequestHandler = (req, res, next) => {
    const header = req.headers.authorization;
    const token = header?.startsWith("Bearer ") ? header.slice(7) : undefined;

    if (!token) {
        res.status(401).json({ message: "Not authenticated" });
        return;
    }

    try {
        const payload = jwt.verify(token, getSecret()) as JwtPayload;
        req.user = payload;
        next();
    } catch {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};

export const requireAdmin: RequestHandler = (req, res, next) => {
    if (req.user?.role !== "admin") {
        res.status(403).json({ message: "Admin access required" });
        return;
    }
    next();
};

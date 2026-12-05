import express from "express";
import jwt from "jsonwebtoken";
export function auth(req, res, next) {
    const authorization = req.headers.authorization;
    const [scheme, token] = authorization?.split(" ") ?? [];
    if (!token || scheme?.toLowerCase() !== "bearer") {
        return res.status(401).json({ msg: "Missing bearer token." });
    }
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        if (typeof payload === "string" || typeof payload.id !== "number") {
            return res.status(401).json({ msg: "Invalid token." });
        }
        res.locals.user = payload;
        return next();
    }
    catch {
        return res.status(401).json({ msg: "Invalid or expired token." });
    }
}
//# sourceMappingURL=auth.js.map
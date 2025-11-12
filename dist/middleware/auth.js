import { AppDataSource } from "../config/db";
import { User } from "../entities/user.js";
import { verifyToken } from "../utils/jwt.js";
import { redisClient } from "../config/redis.js";
export const authMiddleware = async (req, res, next) => {
    try {
        const token = req.cookies?.token;
        if (!token)
            return res.status(401).json({ message: "Not authenticated" });
        let decoded;
        try {
            decoded = verifyToken(token);
        }
        catch (err) {
            res.clearCookie("token");
            return res.status(401).json({ message: "Invalid or expired token" });
        }
        const userRepo = AppDataSource.getRepository(User);
        const user = await userRepo.findOne({ where: { id: decoded.id } });
        if (!user) {
            res.clearCookie("token");
            return res.status(401).json({ message: "User not found" });
        }
        const redisKey = `user:${user.id}:session`;
        const activeSession = await redisClient.get(redisKey);
        if (!activeSession || user.currentSessionId !== activeSession) {
            res.clearCookie("token");
            if (!activeSession) {
                user.currentSessionId = null;
                await userRepo.save(user);
            }
            return res.status(401).json({ message: "Session invalidated (logged out from other device)" });
        }
        req.user = user;
        next();
    }
    catch (error) {
        console.error("authMiddleware error:", error);
        return res.status(500).json({ message: "Internal server error" });
    }
};

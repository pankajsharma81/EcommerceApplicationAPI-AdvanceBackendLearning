import { NextFunction, Request, Response } from "express";
import { redisClient } from "../lib/redis.js";
import { AppError } from "../utils/app-error.js";
import { inMemoryRateLimiter } from "../utils/in-memory-rate-limiter.js";

const WINDOW_SECONDS = 10 * 60;
const MAX_REQUESTS = 300;

export const rateLimiter = async (req: Request, res: Response, next: NextFunction) => {
    const key = req.user?.id ? `rate-limit:user:${req.user.id}` : `rate-limit:ip:${req.ip}`;

    try {
        if(redisClient?.isReady){
            const currentCount = await redisClient.incr(key);

            if(currentCount === 1){
                await redisClient.expire(key, WINDOW_SECONDS);
            }

            const remaining = Math.max(0, MAX_REQUESTS - currentCount);

            res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
            res.setHeader("X-RateLimit-Remaining", remaining);

            if(currentCount > MAX_REQUESTS){
                return next(new AppError("Too Many Requests", 429));
            }

            return next()

        }
    } catch (error) {
        console.error("Redis rate limiter failed:", error)
    }

    // In-Memory fallback
    const result = inMemoryRateLimiter(key,{windowSeconds: WINDOW_SECONDS, maxRequests: MAX_REQUESTS})

    res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
    res.setHeader("X-RateLimit-Remaining", result.remaining);

    if(!result.allowed){
        return next(new AppError("Too Many Requests", 429));
    }

    return next();
}
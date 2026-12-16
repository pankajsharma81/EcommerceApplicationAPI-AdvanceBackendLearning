import { ipKeyGenerator, rateLimit } from "express-rate-limit"
import { createRateLimitStore } from "../config/rate-limit.config.js"
import { success } from "zod"


const commonConfig = {
    standardHeaders: true,
    legacyHeaders: false,
    passOnStoreError: false,
}

export const globalLimiter = rateLimit({
    ...commonConfig,
    windowMs: 15 * 60 * 1000,
    limit: 100,
    store: createRateLimitStore("global:"),
    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
})

export const authLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 1000,
    limit: 5,
    store: createRateLimitStore("auth:"),
    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
})

export const userLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 1000,
    limit: (req) => {
        if (req.user?.role === "ADMIN") return 6;
        if (req.user?.role === "SELLER") return 5;
        return 4;
    },
    keyGenerator: (req) => {
        if(req.user?.id){
            return `user:${req.user.id}`;
        }
        return `ip:${ipKeyGenerator(req.ip ?? "")}`
    },
    store: createRateLimitStore("user:"),
    message: {
        success: false,
        message: "Rate limit exceeded from this account"
    }
});

export const productLimiter = rateLimit({
    ...commonConfig,
    windowMs: 60 * 1000,
    limit: 30,
    store: createRateLimitStore("product:"),
    message: {
        success: false,
        message: "Too many product request: Please try again later."
    }
})
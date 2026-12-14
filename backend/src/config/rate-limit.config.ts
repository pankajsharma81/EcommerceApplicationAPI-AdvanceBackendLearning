import RedisStore from "rate-limit-redis";
import { redisClient } from "../lib/redis.js"

export const createRateLimitStore = (prefix: string) => {
    if(!redisClient){
        throw new Error("Redis is required for rate limiting.");
    }

    const client = redisClient;

    return new RedisStore({
        sendCommand: (...args: string[]) => client.sendCommand(args),prefix,
    })
}
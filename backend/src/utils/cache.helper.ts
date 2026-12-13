import { redisClient } from "../lib/redis.js";

const DEFAULT_TLL = 300;

// Get cached data from Redis
export const getCache = async <T>(key: string): Promise<T | null> => {
    if(!redisClient?.isReady){
        return null;
    }

    try {
        const cachedData = await redisClient.get(key);

        if(cachedData === null){
            console.log("CACHE MISS:",key)
            return null;
        }

        console.log("CACHE HIT:",key)

        return JSON.parse(cachedData) as T;
    } catch (error) {
        console.error(`Redis GET error for key ${key}:`, error);
        return null;
    }
}

// store data in Redis with TTL
export const setCache = async <T>(key: string, data: T, ttl: number = DEFAULT_TLL, group?: string): Promise<void> => {
    if(!redisClient?.isReady){
        return;
    }

    try {
        await redisClient.set(key, JSON.stringify(data), {EX: ttl});

        if(group){
            await redisClient.sAdd(group, key);
            await redisClient.expire(group, ttl)
        }
    } catch (error) {
        console.error(`Redis SET error for key ${key}:`,error);
    }
}

// Delete cached data from Redis.
export const deleteCache = async (key: string): Promise<void> => {
    if(!redisClient?.isReady){
        return;
    }

    try {
        await redisClient.del(key)
    } catch (error) {
        console.error(`Redis DEL error for key ${key}:`, error);
    }
}

// Delete all cache keys registered in a group
export const deleteCacheGroup = async ( group: string ): Promise<void> => {
    if(!redisClient?.isReady){
        return;
    }

    try {
        const keys = await redisClient.sMembers(group);

        if(keys.length > 0){
            await redisClient.del(keys)
        }

        await redisClient.del(group);
    } catch (error) {
        console.log(`Redis group invalidation error for ${group}:`,error)
    }
}
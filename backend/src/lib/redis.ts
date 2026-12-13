import { createClient } from "redis";
import { REDIS_URL } from "../config/env.config.js";

export const redisClient = REDIS_URL ? createClient({ url: REDIS_URL }): null;

if(redisClient){
    redisClient.on("error",(error)=> {
        console.error("Redis Client Error:", error.message);
    })

    redisClient.on("connect", ()=>{
        console.log("Redis connecting...");
    })

    redisClient.on("ready",()=>{
        console.log("Redis connection established.")
    })

    redisClient.on("reconnecting",()=>{
        console.log("Redis reconnecting...")
    })

    redisClient.on("end", () => {
        console.log("Redis connection ended.")
    })
};

export const connectRedis = async (): Promise<void> => {
    if(!redisClient){
        console.warn("REDIS URL is missing. Redis caching is disabled.");
        return;
    }

    if(redisClient.isOpen){
        return;
    }

    try {
        await redisClient.connect()
    } catch (error) {
        console.error("Redis initial connection failed. Application will continue without cache", error)
    }
};

export const disconnectRedis = async (): Promise<void> => {
    if(!redisClient?.isOpen){
        return;
    }

    try {
        await redisClient.quit();
        console.log("Redis connection closed.");
    } catch (error) {
        console.error("Redis shutdown error:", error)
    }
};
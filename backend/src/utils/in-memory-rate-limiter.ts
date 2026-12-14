interface RateLimitEntry {
    count: number;
    resetAt: number;
}

interface RateLimitOptions {
    windowSeconds: number;
    maxRequests: number;
}

const store = new Map<string, RateLimitEntry>();

export const inMemoryRateLimiter = (key: string, options: RateLimitOptions) => {
    const now  = Date.now();
    
    const existing = store.get(key);

    // Create new window or reset expired window
    if(!existing || now >= existing.resetAt){
        store.set(key, {count:1, resetAt: now+ options.windowSeconds * 1000})

        return {
            allowed: true,
            remaining: options.maxRequests - 1,
        }
    }

    existing.count++;

    if(existing.count > options.maxRequests){
        return {
            allowed: false,
            remaining: 0,
        }
    }

    return {
        allowed: true,
        remaining: options.maxRequests - existing.count
    }

}


import app from "./app.js";
import { PORT } from "./config/env.config.js";
import { connectRedis, disconnectRedis } from "./lib/redis.js";

const startServer = async (): Promise<void> => {
  await connectRedis();

  const server = app.listen(PORT, () => {
    console.log(`Server is running on ${PORT}`);
  });

  let isShuttingDown = false;

  const shutdown = async (signal: string): Promise<void> => {
    if(isShuttingDown) return;

    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`)

    server.close(async (error) => {
      if(error){
        console.error("HTTP server shutdown error:", error);
        process.exitCode = 1;
      }

      await disconnectRedis();
      
      console.log("Application shutdown completed")
    })
  }

  process.on("SIGINT", () => void shutdown("SIGINT"));
  process.on("SIGTERM", () => void shutdown("SIGTERM"))
};

startServer();

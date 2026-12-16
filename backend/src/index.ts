import { PORT } from "./config/env.config.js";
import { connectRedis } from "./lib/redis.js";

const port = PORT;

const startServer = async (): Promise<void> => {
  await connectRedis();

  const { default: app } = await import("./app.js");

  app.listen(port, () => {
    console.log(`Server is running on ${port}`);
  });
}

startServer().catch((error) => {
  console.error("Application startup failed: ",error);
  process.exit(1);
});
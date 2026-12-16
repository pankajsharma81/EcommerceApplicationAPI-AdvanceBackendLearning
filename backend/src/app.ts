import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { FRONTEND_URL } from "./config/env.config.js";
import { globalErrorHandler } from "./middlewares/error.middleware.js";
import authRoutes from "./modules/auth/auth.route.js";
import categoryRoutes from "./modules/category/category.route.js";
import productRoutes from "./modules/product/product.route.js";
import orderRoutes from "./modules/order/order.route.js";
import addressRoutes from "./modules/address/address.route.js";
import cartRoutes from "./modules/cart/cart.route.js";
import { globalLimiter } from "./middlewares/rate-limiter.middleware.js";

const app = express();

// app.set("trust proxy",1);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(
  cors({ origin: FRONTEND_URL ?? "http://localhost:5173", credentials: true }),
);

app.get("/health-check", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "server is healthy",
  });
});

app.use("/api", globalLimiter)

app.use("/api/v1/auth", authRoutes)
app.use("/api/v1/category", categoryRoutes)
app.use("/api/v1/product", productRoutes)
app.use("/api/v1/order", orderRoutes)
app.use("/api/v1/address", addressRoutes)
app.use("/api/v1/cart", cartRoutes)

app.use(globalErrorHandler);

export default app;
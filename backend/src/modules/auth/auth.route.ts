import express from "express";
import {
  getCurrentUserController,
  loginUserController,
  logoutAllController,
  logoutController,
  refreshTokenController,
  registerUserController,
} from "./auth.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import {
  loginUserSchema,
  refreshTokenSchema,
  registerUserSchema,
} from "./auth.schema.js";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
  "/register",
  rateLimiter,
  validate(registerUserSchema),
  registerUserController,
);
router.post(
  "/login",
  rateLimiter,
  validate(loginUserSchema),
  loginUserController,
);

router.get("/me", authenticate, rateLimiter, getCurrentUserController);

router.post("/logout", authenticate, rateLimiter, logoutController);
router.post("/logout-all", authenticate, rateLimiter, logoutAllController);

router.post(
  "/refresh-token",
  validate(refreshTokenSchema),
  refreshTokenController,
);

export default router;

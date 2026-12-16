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
import { authLimiter, userLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
  "/register",
  authLimiter,
  validate(registerUserSchema),
  registerUserController,
);
router.post(
  "/login",
  authLimiter,
  validate(loginUserSchema),
  loginUserController,
);

router.get("/me", authenticate, userLimiter, getCurrentUserController);

router.post("/logout", authenticate, userLimiter, logoutController);
router.post("/logout-all", authenticate, userLimiter, logoutAllController);

router.post(
  "/refresh-token",
  authLimiter,
  validate(refreshTokenSchema),
  refreshTokenController,
);

export default router;

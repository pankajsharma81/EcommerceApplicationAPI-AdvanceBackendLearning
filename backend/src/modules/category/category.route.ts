import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createCategorySchema, updateCategorySchema } from "./category.schema.js";
import { createCategoryController, deleteCategoryController, getAllCategories, updateCategoryController } from "./category.controller.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
  "/create-category",
  authenticate,
  authorize("ADMIN"),
  rateLimiter,
  validate(createCategorySchema),
  createCategoryController,
);

router.get(
  "/categories",
  authenticate,
  authorize("ADMIN"),
  rateLimiter,
  getAllCategories,
)

router.patch(
  "/categories/:id",
  authenticate,
  authorize("ADMIN"),
  rateLimiter,
  validate(updateCategorySchema),
  updateCategoryController
)

router.delete(
  "/categories/:id",
  authenticate,
  authorize("ADMIN"),
  rateLimiter,
  deleteCategoryController
)

export default router;
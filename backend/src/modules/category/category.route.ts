  import express from "express";
  import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
  import { validate } from "../../middlewares/validate.middleware.js";
  import { createCategorySchema, updateCategorySchema } from "./category.schema.js";
  import { createCategoryController, deleteCategoryController, getAllCategories, updateCategoryController } from "./category.controller.js";
  import { userLimiter } from "../../middlewares/rate-limiter.middleware.js";

  const router = express.Router();

  router.post(
    "/create-category",
    authenticate,
    userLimiter,
    authorize("ADMIN"),
    validate(createCategorySchema),
    createCategoryController,
  );

  router.get(
    "/categories",
    authenticate,
    userLimiter,
    authorize("ADMIN"),
    getAllCategories,
  )

  router.patch(
    "/categories/:id",
    authenticate,
    userLimiter,
    authorize("ADMIN"),
    validate(updateCategorySchema),
    updateCategoryController
  )

  router.delete(
    "/categories/:id",
    authenticate,
    userLimiter,
    authorize("ADMIN"),
    deleteCategoryController
  )

  export default router;
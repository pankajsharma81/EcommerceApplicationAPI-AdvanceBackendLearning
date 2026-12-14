import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { uploadImage } from "../../middlewares/upload.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createProductSchema, updateProductSchema } from "./product.schema.js";
import {
  createProductController,
  deleteProduct,
  getAllActiveProducts,
  getAllProducts,
  getProductsByCategoryIdController,
  toggleActiveProduct,
  updateProduct,
} from "./product.controller.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
  "/create-product",
  authenticate,
  authorize("SELLER"),
  rateLimiter,
  uploadImage.array("images", 5),
  validate(createProductSchema),
  createProductController,
);

router.get(
  "/category/:categoryId",
  rateLimiter,
  getProductsByCategoryIdController,
);

router.get(
  "/products",
  authenticate,
  authorize("ADMIN"),
  rateLimiter,
  getAllProducts,
);

router.patch(
  "/update-product/:id",
  authenticate,
  authorize("SELLER"),
  rateLimiter,
  uploadImage.array("images", 5),
  validate(updateProductSchema),
  updateProduct,
);

router.delete(
  "/delete-product/:id",
  authenticate,
  authorize("SELLER"),
  rateLimiter,
  deleteProduct,
);

router.patch(
  "/:id/toggle-active",
  authenticate,
  authorize("SELLER"),
  rateLimiter,
  toggleActiveProduct,
);

router.get("/active-products", rateLimiter, getAllActiveProducts);

export default router;

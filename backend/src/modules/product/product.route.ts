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
import { productLimiter, userLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
  "/create-product",
  authenticate,
  userLimiter,
  authorize("SELLER"),
  uploadImage.array("images", 5),
  validate(createProductSchema),
  createProductController,
);

router.get(
  "/category/:categoryId",
  productLimiter,
  getProductsByCategoryIdController,
);

router.get(
  "/products",
  authenticate,
  userLimiter,
  authorize("ADMIN"),
  getAllProducts,
);

router.patch(
  "/update-product/:id",
  authenticate,
  userLimiter,
  authorize("SELLER"),
  uploadImage.array("images", 5),
  validate(updateProductSchema),
  updateProduct,
);

router.delete(
  "/delete-product/:id",
  authenticate,
  userLimiter,
  authorize("SELLER"),
  deleteProduct,
);

router.patch(
  "/:id/toggle-active",
  authenticate,
  userLimiter,
  authorize("SELLER"),
  toggleActiveProduct,
);

router.get("/active-products", productLimiter, getAllActiveProducts);

export default router;

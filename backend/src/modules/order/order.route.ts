import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { createOrderSchema, updateOrderStatusSchema } from "./order.schema.js";
import { cancelOrderController, createOrderController, getMyOrdersController, updateOrderStatusController } from "./order.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router();

router.post(
    "/create-order",
    authenticate,
    rateLimiter,
    validate(createOrderSchema),
    createOrderController
);

router.get(
    "/get-my-orders",
    authenticate,
    rateLimiter,
    getMyOrdersController
)

router.patch(
    "/:orderId/cancel",
    authenticate,
    rateLimiter,
    cancelOrderController
)

router.patch(
    "/:orderId/status",
    authenticate,
    authorize("ADMIN"),
    rateLimiter,
    validate(updateOrderStatusSchema),
    updateOrderStatusController
)

export default router;
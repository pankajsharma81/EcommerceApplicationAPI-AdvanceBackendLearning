import express from "express";
import { authenticate, authorize } from "../../middlewares/auth.middleware.js";
import { createOrderSchema, updateOrderStatusSchema } from "./order.schema.js";
import { cancelOrderController, createOrderController, getMyOrdersController, updateOrderStatusController } from "./order.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = express.Router();

router.post(
    "/create-order",
    authenticate,
    validate(createOrderSchema),
    createOrderController
);

router.get(
    "/get-my-orders",
    authenticate,
    getMyOrdersController
)

router.patch(
    "/:orderId/cancel",
    authenticate,
    cancelOrderController
)

router.patch(
    "/:orderId/status",
    authenticate,
    authorize("ADMIN"),
    validate(updateOrderStatusSchema),
    updateOrderStatusController
)

export default router;
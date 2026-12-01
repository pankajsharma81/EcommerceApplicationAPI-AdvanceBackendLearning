import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { createOrderSchema } from "./order.schema.js";
import { createOrderController } from "./order.controller.js";
import { validate } from "../../middlewares/validate.middleware.js";

const router = express.Router();

router.post(
    "/create-order",
    authenticate,
    validate(createOrderSchema),
    createOrderController
);

export default router;
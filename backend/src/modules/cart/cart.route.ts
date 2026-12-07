import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { addCartItemSchema } from "./cart.schema.js";
import { addCartItemController } from "./cart.controller.js";

const router = express.Router()

router.post(
    "/addToCart",
    authenticate,
    validate(addCartItemSchema),
    addCartItemController
)

export default router;
import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { addCartItemSchema, updateCartItemSchema } from "./cart.schema.js";
import { addCartItemController, clearCartController, getMyCartController, removeCartItemController, updateCartItemController } from "./cart.controller.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router()

router.post(
    "/add-to-cart",
    authenticate,
    rateLimiter,
    validate(addCartItemSchema),
    addCartItemController
)

router.get(
    "/my-cart",
    authenticate,
    rateLimiter,
    getMyCartController
)

router.patch(
    "/updateCartItem/:cartItemId",
    authenticate,
    rateLimiter,
    validate(updateCartItemSchema),
    updateCartItemController
)

router.delete(
    "/removeCartItem/:cartItemId",
    authenticate,
    rateLimiter,
    removeCartItemController
)

router.delete(
    "/clearCart",
    authenticate,
    rateLimiter,
    clearCartController
)

export default router;
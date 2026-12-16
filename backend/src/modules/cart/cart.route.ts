import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { addCartItemSchema, updateCartItemSchema } from "./cart.schema.js";
import { addCartItemController, clearCartController, getMyCartController, removeCartItemController, updateCartItemController } from "./cart.controller.js";
import { userLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router()

router.post(
    "/add-to-cart",
    authenticate,
    userLimiter,
    validate(addCartItemSchema),
    addCartItemController
)

router.get(
    "/my-cart",
    authenticate,
    userLimiter,
    getMyCartController
)

router.patch(
    "/updateCartItem/:cartItemId",
    authenticate,
    userLimiter,
    validate(updateCartItemSchema),
    updateCartItemController
)

router.delete(
    "/removeCartItem/:cartItemId",
    authenticate,
    userLimiter,
    removeCartItemController
)

router.delete(
    "/clearCart",
    authenticate,
    userLimiter,
    clearCartController
)

export default router;
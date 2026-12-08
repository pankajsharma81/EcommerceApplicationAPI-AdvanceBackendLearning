import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { addCartItemSchema, updateCartItemSchema } from "./cart.schema.js";
import { addCartItemController, clearCartController, getMyCartController, removeCartItemController, updateCartItemController } from "./cart.controller.js";

const router = express.Router()

router.post(
    "/add-to-cart",
    authenticate,
    validate(addCartItemSchema),
    addCartItemController
)

router.get(
    "/my-cart",
    authenticate,
    getMyCartController
)

router.patch(
    "/updateCartItem/:cartItemId",
    authenticate,
    validate(updateCartItemSchema),
    updateCartItemController
)

router.delete(
    "/removeCartItem/:cartItemId",
    authenticate,
    removeCartItemController
)

router.delete(
    "/clearCart",
    authenticate,
    clearCartController
)

export default router;
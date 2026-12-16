import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createAddressSchema, updateAddressSchema } from "./address.schema.js";
import { createAddressController, deleteAddressController, getAllAddressController, updateAddressController } from "./address.controller.js";
import { userLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router()

router.post(
    "/create-address",
    authenticate,
    userLimiter,
    validate(createAddressSchema),
    createAddressController
);

router.get(
    "/get-addresses",
    authenticate,
    userLimiter,
    getAllAddressController
)

router.patch(
    "/update-address/:addressId",
    authenticate,
    userLimiter,
    validate(updateAddressSchema),
    updateAddressController
)

router.delete(
    "/delete-address/:addressId",
    authenticate,
    userLimiter,
    deleteAddressController
)

export default router;
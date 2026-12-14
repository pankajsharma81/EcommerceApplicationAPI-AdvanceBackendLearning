import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createAddressSchema, updateAddressSchema } from "./address.schema.js";
import { createAddressController, deleteAddressController, getAllAddressController, updateAddressController } from "./address.controller.js";
import { rateLimiter } from "../../middlewares/rate-limiter.middleware.js";

const router = express.Router()

router.post(
    "/create-address",
    authenticate,
    rateLimiter,
    validate(createAddressSchema),
    createAddressController
);

router.get(
    "/get-addresses",
    authenticate,
    rateLimiter,
    getAllAddressController
)

router.patch(
    "/update-address/:addressId",
    authenticate,
    rateLimiter,
    validate(updateAddressSchema),
    updateAddressController
)

router.delete(
    "/delete-address/:addressId",
    authenticate,
    rateLimiter,
    deleteAddressController
)

export default router;
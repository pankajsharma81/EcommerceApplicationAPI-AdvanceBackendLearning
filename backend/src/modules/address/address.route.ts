import express from "express";
import { authenticate } from "../../middlewares/auth.middleware.js";
import { validate } from "../../middlewares/validate.middleware.js";
import { createAddressSchema, updateAddressSchema } from "./address.schema.js";
import { createAddressController, deleteAddressController, getAllAddressController, updateAddressController } from "./address.controller.js";

const router = express.Router()

router.post(
    "/create-address",
    authenticate,
    validate(createAddressSchema),
    createAddressController
);

router.get(
    "/get-addresses",
    authenticate,
    getAllAddressController
)

router.patch(
    "/update-address/:addressId",
    authenticate,
    validate(updateAddressSchema),
    updateAddressController
)

router.delete(
    "/delete-address/:addressId",
    authenticate,
    deleteAddressController
)

export default router;
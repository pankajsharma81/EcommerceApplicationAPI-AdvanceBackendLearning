import { Request, Response } from "express";
import { catchAsync } from "../../utils/catch-async.js";
import { addressService } from "./address.container.js";
import { sendResponse } from "../../utils/send-response.js";

export const createAddressController = catchAsync(
    async (req: Request, res: Response) => {
        const address = await addressService.createAddress(req.user.id, req.body);

        sendResponse({
            res,
            statusCode: 201,
            message: "Address created successfully",
            data: address
        })
    }
);

export const getAllAddressController = catchAsync(
    async (req: Request, res: Response) => {
        const address = await addressService.getAllAddress(req.user.id);

        sendResponse({
            res,
            statusCode: 200,
            message: "Address fetched successfully",
            data: address
        })
    }
)

export const updateAddressController = catchAsync(
    async (req: Request, res: Response) => {
        const address = await addressService.updateAddress(req.user.id, req.params.addressId as string, req.body);

        sendResponse({
            res,
            statusCode: 200,
            message: "Address updated successfully",
            data: address
        })
    }
)

export const deleteAddressController = catchAsync(
    async (req: Request, res: Response) => {
        const address = await addressService.deleteAddress(req.user.id, req.params.addressId as string);

        sendResponse({
            res,
            statusCode: 200,
            message: "Address deleted successfully",
            data: address
        })
    }
)
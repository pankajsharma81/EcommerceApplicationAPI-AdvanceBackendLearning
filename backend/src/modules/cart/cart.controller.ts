import { Request, Response } from "express";
import { catchAsync } from "../../utils/catch-async.js";
import { cartService } from "./cart.container.js";
import { sendResponse } from "../../utils/send-response.js";

export const addCartItemController = catchAsync(
    async(req: Request, res: Response) => {
        const cartItem = await cartService.addProductToCart(req.user.id, req.body);
        
        sendResponse({
            res,
            statusCode: 201,
            message: "Product added to cart successfully",
            data: cartItem,
        })
    }
)
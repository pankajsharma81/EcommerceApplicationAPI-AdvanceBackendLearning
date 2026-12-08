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

export const getMyCartController = catchAsync(
    async(req: Request, res: Response) => {
        const cart = await cartService.getMyCart(req.user.id);

        sendResponse({
            res,
            statusCode: 200,
            message: "CartItem fetched successfully",
            data: cart,
        })
    }
)

export const updateCartItemController = catchAsync(
    async(req: Request, res: Response) => {
        const cartItem = await cartService.updateCartItem(req.user.id, req.params.cartItemId as string, req.body);
        
        sendResponse({
            res,
            statusCode: 200,
            message: "CartItem updated successfully",
            data: cartItem
        })
    }
)

export const removeCartItemController = catchAsync(
    async (req: Request, res: Response) => {
        const cartItem = await cartService.removeCartItem(req.user.id, req.params.cartItemId as string);

        sendResponse({
            res,
            statusCode: 200,
            message: "CartItem removed successfully",
            data: cartItem
        })
    }
)

export const clearCartController = catchAsync(
    async(req: Request, res: Response) => {
        await cartService.clearCart(req.user.id);

        sendResponse({
            res,
            statusCode: 200,
            message: "Cart Cleared successfully"
        })
    }
)
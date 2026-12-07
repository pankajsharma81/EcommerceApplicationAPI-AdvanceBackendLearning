import { CartItem, Product } from "../../../generated/prisma/client.js";
import { AddCartItemResponse } from "./cart.response.js";

export const addCartItemMapper = (cartItem: CartItem & {product: Product}): AddCartItemResponse => {
    return {
        id: cartItem.id,
        cartId: cartItem.cartId,
        productId: cartItem.productId,
        quantity: cartItem.quantity,
        
        product: {
            id: cartItem.product.id,
            name: cartItem.product.name,
            description: cartItem.product.description,
            imageUrl: cartItem.product.imageUrls,
            price: Number(cartItem.product.price),
            isActive: cartItem.product.isActive,
        },

        createdAt: cartItem.createdAt,
        updatedAt: cartItem.updatedAt,
    }
}
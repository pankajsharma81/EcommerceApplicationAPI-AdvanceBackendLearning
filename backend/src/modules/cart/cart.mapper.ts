import { CartItem, Prisma, Product } from "../../../generated/prisma/client.js";
import { CartWithItems } from "./cart.interface.js";
import { AddCartItemResponse, GetMyCartResponse } from "./cart.response.js";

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

export type CartResponseInput = {
    id: string;
    totalPrice: Prisma.Decimal,
    totalItems:number;
    items: (CartWithItems["cartItems"][number] & {
        price: Prisma.Decimal;
        subTotal: Prisma.Decimal;
    })[];
}

export const getMyCartMapper = (cart: CartResponseInput | null): GetMyCartResponse => {
    if(!cart){
        return {
            id: null,
            totalPrice: 0,
            totalItems: 0,
            items: []
        }
    }

    return {
        id: cart.id,
        totalPrice:Number(cart.totalPrice),
        totalItems: cart.totalItems,
        items: cart.items.map((item) => ({
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            price: Number(item.quantity),
            subTotal: Number(item.subTotal),
            product:{
                id: item.product.id,
                name: item.product.name,
                description: item.product.description,
                imageUrls: item.product.imageUrls,
                stock: item.product.stock,
                isActive: item.product.isActive
            }
        }))
    }
}
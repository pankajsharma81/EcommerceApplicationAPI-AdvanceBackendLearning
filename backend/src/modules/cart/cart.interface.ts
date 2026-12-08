import { CartItem, Prisma, Product } from "../../../generated/prisma/client.js";

export type CartWithItems = Prisma.CartGetPayload<{
    include:{
        cartItems:{
            include:{
                product:{
                    select:{
                        id: true;
                        name: true
                        description: true;
                        imageUrls: true;
                        price: true;
                        stock: true;
                        isActive: true;
                    }
                }
            }
        }
    }
}>

export interface ICartRepository {
    addCartItem(userId: string, productId: string, quantity: number): Promise<CartItem & {product: Product}>;

    getCartByUserId(userId: string): Promise<CartWithItems | null>;

    getCartItem(userId: string, cartItemId: string): Promise<CartItem & { product: Product} | null>;
    updateCartItem(cartItemId: string, quantity: number): Promise<CartItem & { product: Product}>;

    removeCartItem(cartItemId: string): Promise<CartItem>

    clearCart(userId: string): Promise<{count: number}>
}
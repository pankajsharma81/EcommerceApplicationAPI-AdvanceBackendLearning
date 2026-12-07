import { CartItem, Product } from "../../../generated/prisma/client.js";

export interface ICartRepository {
    addCartItem(userId: string, productId: string, quantity: number): Promise<CartItem & {product: Product}>;

    
}
import { OrderStatus } from "../../../generated/prisma/enums.js";

export interface createOrderResponse {
    id: string;
    userId: string;
    totalPrice: number;
    totalItems: number;
    status: OrderStatus;
    createdAt: Date;
    updatedAt: Date;
    orderItems: {
        id: string;
        productId: string;
        quantity: number;
        priceAtPurchase: number;
        createdAt: Date;
        updatedAt: Date;
    }[];
}
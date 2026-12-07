import { OrderStatus } from "../../../generated/prisma/enums.js";

export interface createOrderResponse {
    id: string;
    userId: string;

    addressId: string | null;

    deliveryAddressType: string;
    deliveryAddressLine: string;
    deliveryAddressLine2: string | null;
    deliveryCity: string;
    deliveryState: string;
    deliveryPostalCode: string;
    deliveryCountry: string;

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
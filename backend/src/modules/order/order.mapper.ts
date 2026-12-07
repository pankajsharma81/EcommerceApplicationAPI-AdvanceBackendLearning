import { Order, OrderItem } from "../../../generated/prisma/client.js";
import { createOrderResponse } from "./order.response.js";


export const createOrderMapper = (
    order: Order & {
        orderItems: OrderItem[];
    }
): createOrderResponse => {
    return {
        id: order.id,
        userId: order.userId,

        addressId: order.addressId,

        deliveryAddressType: order.deliveryAddressType,
        deliveryAddressLine: order.deliveryAddressLine,
        deliveryAddressLine2: order.deliveryAddressLine2,
        deliveryCity: order.deliveryCity,
        deliveryState: order.deliveryState,
        deliveryPostalCode: order.deliveryPostalCode,
        deliveryCountry: order.deliveryCountry,

        totalPrice: Number(order.totalPrice),
        totalItems: order.totalItems,
        status: order.status,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        
        orderItems: order.orderItems.map((item) => ({
            id: item.id,
            productId: item.productId,
            quantity: item.quantity,
            priceAtPurchase: Number(item.priceAtPurchase),
            createdAt: item.createdAt,
            updatedAt: item.updatedAt
        }))
    }
}
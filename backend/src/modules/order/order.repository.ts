import { includes } from "zod";
import { Address, Order, OrderItem, OrderStatus, Product } from "../../../generated/prisma/client.js";
import { Decimal } from "../../../generated/prisma/internal/prismaNamespace.js";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/app-error.js";
import { IOrderItemCreate, IOrderRepository } from "./order.interface.js";

export class OrderRepository implements IOrderRepository {

    async getProductByIds(productIds: string[]): Promise<Product[]> {
        return prisma.product.findMany({
            where: {
                id: {
                    in: productIds
                }
            }
        })
    };

    async getAddressByUserIdAndAddressId(userId: string, addressId: string): Promise<Address | null> {
        return prisma.address.findFirst({
            where: {
                id: addressId,
                userId
            }
        })
    };

    async createOrder(userId: string, address: Address, items: IOrderItemCreate[], totalPrice: Decimal, totalItems: number): Promise<Order & { orderItems: OrderItem[]; }> {

        return await prisma.$transaction(async (tx) => {
            // 1. Reduce product stock
            for (const item of items){
                const result = await tx.product.updateMany({
                    where:{
                        id: item.productId,
                        isActive: true,
                        price: item.priceAtPurchase,
                        stock: {
                            gte: item.quantity
                        }
                    },
                    data: {
                        stock: {
                            decrement: item.quantity
                        }
                    }
                })

                if(result.count === 0){
                    throw new AppError("Product price changed or product is unavailable. Please try again", 409);
                }
            }

            // 2. Create Order with delivery address snapshot
            const order = await tx.order.create({
                data: {
                    userId,

                    addressId: address.id,

                    deliveryAddressType: address.addressType,
                    deliveryAddressLine: address.addressLine,
                    deliveryAddressLine2: address.addressLine2,
                    deliveryCity: address.city,
                    deliveryState: address.state,
                    deliveryPostalCode: address.postalCode,
                    deliveryCountry: address.country,
                    
                    totalPrice,
                    totalItems,
                    orderItems: {
                        create: items
                    }
                },
                include:{
                    orderItems: true
                }
            })

            // 3. clear user's cart
            await tx.cartItem.deleteMany({
                where: {
                    cart: {
                        userId
                    }
                }
            })
            return order


        })
    }

    async getOrderByUserId(userId: string){
        const order = await prisma.order.findMany({
            where: {
                userId
            },
            include:{
                orderItems:true
            },
            orderBy: {
                createdAt: "desc"
            }
        });
        return order
    }

    async getOrderById(userId: string, orderId: string): Promise<(Order & { orderItems: OrderItem[]; }) | null> {
        return await prisma.order.findFirst({
            where: {
                id: orderId,
                userId
            },
            include:{
                orderItems: true
            }
        })
    }

    async cancelOrder(userId: string, orderId: string): Promise<(Order & { orderItems: OrderItem[]; })> {
        return await prisma.$transaction(async (tx)=> {
            // update order status
            const result = await tx.order.updateMany({
                where: {
                    id: orderId,
                    userId,
                    status: OrderStatus.PENDING
                },
                data: {
                    status: OrderStatus.CANCELLED
                }
            })

            if(result.count === 0 ){
                throw new AppError("Order cannot be cancelled", 409);
            }

            // Restore product stock
            const orderItems = await tx.orderItem.findMany({
                where: {
                    orderId
                }
            })

            for(const item of orderItems){
                await tx.product.update({
                    where: {
                        id: item.productId
                    },
                    data: {
                        stock: {
                            increment: item.quantity
                        }
                    }
                })
            }

            return await tx.order.findUniqueOrThrow({
                where: {
                    id: orderId,
                },
                include: {
                    orderItems: true
                }
            })
        })
    }

    async updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order & { orderItems: OrderItem[]}> {
        return prisma.$transaction(async (tx) => {

            // only PENDING -> DELIVERED or CANCELLED is allowed
            if(status !== OrderStatus.DELIVERED && status !== OrderStatus.CANCELLED){
                throw new AppError("Invalid order status transition", 400)
            }

            // 1. Update only a PENDING order
            const result = await tx.order.updateMany({
                where: {
                    id: orderId,
                    status: OrderStatus.PENDING
                },
                data: {
                    status
                }
            })

            if(result.count === 0){
                throw new AppError("Order not found or status cannot be changed. Only pending orders can be updated.", 409)
            }


            // 2. Restore stock only when order is cancelled
            if(status === OrderStatus.CANCELLED){
                const orderItems = await tx.orderItem.findMany({
                    where: {
                        orderId
                    }
                })
                for (const item of orderItems){
                    await tx.product.update({
                        where: {
                            id: item.productId,
                        },
                        data: {
                            stock: {
                                increment: item.quantity
                            }
                        }
                    })
                }
            }
                
            // 4. return updated order
            return tx.order.findUniqueOrThrow({
                where: {
                    id: orderId
                },
                include: {
                    orderItems: true,
                }
            })
        })
    }

    
}
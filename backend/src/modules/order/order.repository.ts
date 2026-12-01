import { Order, OrderItem, Product } from "../../../generated/prisma/client.js";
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

    async createOrder(userId: string, items: IOrderItemCreate[], totalPrice: Decimal, totalItems: number): Promise<Order & { orderItems: OrderItem[]; }> {

        return await prisma.$transaction(async (tx) => {
            // 1. Reduce product stock
            for (const item of items){
                const result = await tx.product.updateMany({
                    where:{
                        id: item.productId,
                        isActive: true,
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
                    throw new AppError("Product unavailable or insufficient stock", 409);
                }
            }

            // 2. Create Order and Order Items
            const order = await tx.order.create({
                data: {
                    userId,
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

    
}
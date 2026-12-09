import { OrderStatus, Prisma } from '../../../generated/prisma/client.js';
import { AppError } from '../../utils/app-error.js';
import { IOrderRepository } from './order.interface.js';
import { createOrderMapper } from './order.mapper.js';
import { createOrderDto } from './order.schema.js';

export class OrderService {
    constructor( private readonly orderRepository: IOrderRepository) {}

    async createOrder(userId: string, data: createOrderDto) {
        // validate address
        const address = await this.orderRepository.getAddressByUserIdAndAddressId(userId, data.addressId);

        if(!address){
            throw new AppError("Address not found", 404);
        }

        // check duplicate product IDs
        const productIds = data.items.map(item => item.productId);

        if (new Set(productIds).size !== productIds.length ){
            throw new AppError("Duplicate products are not allowed", 400);
        }

        // fetch products
        const products = await this.orderRepository.getProductByIds(productIds);

        if(products.length !== productIds.length) {
            throw new AppError("One or more products not found", 404);
        }

        const productMap = new Map(
            products.map(product => [product.id, product])
        )

        let totalPrice = new Prisma.Decimal(0);
        let totalItems = 0;

        const orderItems = [];

        // Validate products and calculate total
        for (const item of data.items){
            const product = productMap.get(item.productId);

            if(!product || !product.isActive){
                throw new AppError("Product not available", 404);
            }

            if( product.stock < item.quantity ){
                throw new AppError(`Insufficient stock for ${product.name}`, 409)
            }
            const itemTotal = new Prisma.Decimal(product.price).mul(item.quantity);
            totalPrice = totalPrice.add(itemTotal)

            totalItems += item.quantity;

            orderItems.push({
                productId: product.id,
                quantity: item.quantity,
                priceAtPurchase: new Prisma.Decimal(product.price)
            });
        }

        // create order
        const order = await this.orderRepository.createOrder(
            userId,
            address,
            orderItems,
            totalPrice,
            totalItems
        );

        return createOrderMapper(order)

    }

    async getMyOrders(userId: string){
        const orders = await this.orderRepository.getOrderByUserId(userId);

        return orders.map(order => createOrderMapper(order))
    }

    async cancelOrder(userId: string, orderId: string) {
        const existingOrder = await this.orderRepository.getOrderById(userId, orderId);

        if(!existingOrder){
            throw new AppError("Order not found", 404);
        }

        if(existingOrder.status !== OrderStatus.PENDING){
            throw new AppError("Only pending orders can be cancelled", 400);
        }

        const order = await this.orderRepository.cancelOrder(userId, orderId);

        return createOrderMapper(order)
    }

    async updateOrderStatus(orderId: string, status: OrderStatus){
        const order = await this.orderRepository.updateOrderStatus(orderId, status);

        return createOrderMapper(order);
    }
}
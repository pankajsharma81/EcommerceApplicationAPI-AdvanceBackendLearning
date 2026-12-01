import {
  Order,
  OrderItem,
  Prisma,
  Product,
} from "../../../generated/prisma/client.js";

export interface IOrderItemInput {
  productId: string;
  quantity: number;
}

export interface IOrderItemCreate {
  productId: string;
  quantity: number;
  priceAtPurchase: Prisma.Decimal;
}

export interface IOrderRepository {
  getProductByIds(productIds: string[]): Promise<Product[]>;

  createOrder(
    userId: string,
    item: IOrderItemCreate[],
    totalPrice: Prisma.Decimal,
    totalItems: number,
  ): Promise<Order & { orderItems: OrderItem[] }>;
}

import {
  Address,
  Order,
  OrderItem,
  OrderStatus,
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

  getAddressByUserIdAndAddressId(userId: string, addressId: string): Promise<Address | null>;

  createOrder(
    userId: string,
    address: Address,
    item: IOrderItemCreate[],
    totalPrice: Prisma.Decimal,
    totalItems: number,
  ): Promise<Order & { orderItems: OrderItem[] }>;

  getOrderByUserId(userId: string): Promise<(Order & { orderItems: OrderItem[] })[]>;

  getOrderById(userId: string, orderId: string): Promise<(Order & { orderItems: OrderItem[] }) | null>
  cancelOrder(userId: string, orderId: string): Promise<(Order & { orderItems: OrderItem[] })>

  updateOrderStatus(orderId: string, status: OrderStatus): Promise<Order & {orderItems: OrderItem[]}>
}

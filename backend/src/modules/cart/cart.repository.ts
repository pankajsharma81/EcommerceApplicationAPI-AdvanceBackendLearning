import { CartItem, Product } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { AppError } from "../../utils/app-error.js";
import { CartWithItems, ICartRepository } from "./cart.interface.js";

export class CartRepository implements ICartRepository {
  async addCartItem(
    userId: string,
    productId: string,
    quantity: number,
  ): Promise<CartItem & { product: Product }> {
    return prisma.$transaction(async (tx) => {
      // 1. Get current product stock
      const product = await tx.product.findUnique({
        where: {
          id: productId,
        },
      });

      if (!product || !product.isActive) {
        throw new AppError("Product is not available", 404);
      }

      // Find or create user's cart
      const cart = await tx.cart.upsert({
        where: {
          userId,
        },
        create: {
          userId,
        },
        update: {},
      });

      // 3. Add or increment cart item
      const cartItem = await tx.cartItem.upsert({
        where: {
          cartId_productId: {
            cartId: cart.id,
            productId,
          },
        },

        create: {
          cartId: cart.id,
          productId,
          quantity,
        },

        update: {
          quantity: {
            increment: quantity,
          },
        },

        include: {
          product: true,
        },
      });

      // 4. Validate final quantity
      if (cartItem.quantity > product.stock) {
        throw new AppError("Requested quantity exceeds available stock", 409);
      }

      return cartItem;
    });
  }

  async getCartByUserId(userId: string): Promise<CartWithItems | null> {
    return prisma.cart.findUnique({
      where: {
        userId,
      },
      include: {
        cartItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                description: true,
                imageUrls: true,
                price: true,
                stock: true,
                isActive: true,
              },
            },
          },
          orderBy:{
            createdAt: "desc"
          }
        },
      },
    });
  }

  async getCartItem(userId: string, cartItemId: string): Promise<(CartItem & { product: Product; }) | null> {
    return prisma.cartItem.findFirst({
      where: {
        id: cartItemId,
        cart: {
          userId
        }
      },
      include: {
        product: true
      }
    })
  }

  async updateCartItem(cartItemId: string, quantity: number): Promise<CartItem & { product: Product; }> {
    return prisma.cartItem.update({
      where: {
        id: cartItemId,
      },
      data: {
        quantity
      },
      include: {
        product: true
      }
    })
  }

  async removeCartItem(cartItemId: string): Promise<CartItem> {
    return prisma.cartItem.delete({
      where:{
        id: cartItemId
      }
    })
  }

  async clearCart(userId: string): Promise<{ count: number; }> {
    return prisma.cartItem.deleteMany({
      where: {
        cart: {
          userId
        }
      }
    })
  }
}

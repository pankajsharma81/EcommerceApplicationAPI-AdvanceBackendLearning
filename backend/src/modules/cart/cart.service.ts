import { Prisma } from "../../../generated/prisma/client.js";
import { AppError } from "../../utils/app-error.js";
import { deleteCache, getCache, setCache } from "../../utils/cache.helper.js";
import { IProductRepository } from "../product/product.interface.js";
import { ICartRepository } from "./cart.interface.js";
import { addCartItemMapper, getMyCartMapper } from "./cart.mapper.js";
import { GetMyCartResponse } from "./cart.response.js";
import { addCartItemDto, updateCartItemDto } from "./cart.schema.js";

export class CartService {
  constructor(
    private readonly cartRepository: ICartRepository,
    private readonly productRepository: IProductRepository,
  ) {}

  async addProductToCart(userId: string, data: addCartItemDto) {
    const product = await this.productRepository.findProductById(data.productId);

    if(!product){
        throw new AppError("Product not found", 404);
    }

    if(!product.isActive){
        throw new AppError("Product is not available", 404);
    }

    if(data.quantity > product.stock){
        throw new AppError("Insufficient product stock", 409)
    }

    const cartItem = await this.cartRepository.addCartItem(userId, product.id, data.quantity);

    await deleteCache(`cart:${userId}`)

    return addCartItemMapper(cartItem)
  }

  async getMyCart(userId: string): Promise<GetMyCartResponse>{
    const cacheKey = `cart:${userId}`;

    // 1. Check Redis Cache
    const cachedCart = await getCache<GetMyCartResponse>(cacheKey);

    if(cachedCart !== null){
      return cachedCart;
    }

    // 2. Fetch Cart from database
    const cart = await this.cartRepository.getCartByUserId(userId);

    if(!cart){
      const emptyCart = getMyCartMapper(null)
      await setCache(cacheKey, emptyCart);
      return emptyCart
    }

    // 3. Calculate cart totals
    let totalItems = 0;
    let totalPrice = new Prisma.Decimal(0);

    const items = cart.cartItems.map((item)=> {
      const price = new Prisma.Decimal(item.product.price);
      const subTotal = price.mul(item.quantity);

      totalItems += item.quantity;
      totalPrice = totalPrice.add(subTotal);

      return {
        ...item,
        price,
        subTotal
      }
    })

    const cartResponse = getMyCartMapper({
      id: cart.id,
      totalItems,
      totalPrice,
      items
    })

    // Store response in Redis (TTL: 300 second)
    await setCache(cacheKey,cartResponse);

    return cartResponse;
  }

  async updateCartItem(userId: string, cartItemId: string, data: updateCartItemDto){
    const cartItem = await this.cartRepository.getCartItem(userId, cartItemId);

    if(!cartItem){
      throw new AppError("Cart item not found", 404)
    }

    if(!cartItem.product.isActive){
      throw new AppError("Product is not available", 404)
    }

    if(data.quantity > cartItem.product.stock){
      throw new AppError("Insufficient product stock", 409)
    }

    const updateCartItem = await this.cartRepository.updateCartItem(cartItemId, data.quantity);

    await deleteCache(`cart:${userId}`)

    return addCartItemMapper(updateCartItem)
  }

  async removeCartItem(userId: string, cartItemId: string){
    const getCartItem = await this.cartRepository.getCartItem(userId, cartItemId);

    if(!getCartItem){
      throw new AppError("cart item not found", 404);
    }

    await this.cartRepository.removeCartItem(cartItemId)

    await deleteCache(`cart:${userId}`);
  }

  async clearCart(userId: string){
    await this.cartRepository.clearCart(userId)
  }
}

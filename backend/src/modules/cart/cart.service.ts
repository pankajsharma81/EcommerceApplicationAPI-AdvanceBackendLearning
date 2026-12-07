import { AppError } from "../../utils/app-error.js";
import { IProductRepository } from "../product/product.interface.js";
import { ICartRepository } from "./cart.interface.js";
import { addCartItemMapper } from "./cart.mapper.js";
import { addCartItemDto } from "./cart.schema.js";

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

    return addCartItemMapper(cartItem)
  }
}

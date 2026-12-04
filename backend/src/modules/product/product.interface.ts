import { Product } from "../../../generated/prisma/client.js";
import { createProductDto } from "./product.schema.js";

export interface IProductRepository {
  findProductByName(name: string): Promise<Product | null>;
  createProduct(data: createProductDto): Promise<Product>;

  findProductByCategoryId(categoryId: string): Promise<Product[]>;

  findAllProducts(): Promise<Product[]>;

  findProductById(id: string): Promise<Product | null>;
  updateProduct(
    id: string,
    data: {
      categoryId?: string;
      name?: string;
      description?: string;
      stock?: number;
      price?: number;
      imageUrls?: string[];
    },
  ): Promise<Product>;
  
  getProductByIdAndSellerId(productId: string, sellerId: string): Promise<Product | null>
  deleteProduct(productId: string ): Promise<Product>

  toggleActiveProduct(productId: string, isActive: boolean): Promise<Product>

  findAllActiveProducts(): Promise<Product[]>

}

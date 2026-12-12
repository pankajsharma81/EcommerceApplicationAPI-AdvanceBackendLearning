import { Product } from "../../../generated/prisma/client.js";
import { productQueryDto } from "./product.schema.js";

export interface IProductRepository {
  findProductByName(name: string): Promise<Product | null>;
  createProduct(data: {
    userId: string;
    categoryId: string;
    name: string;
    description?: string;
    imageUrls: string[];
    price: number;
    stock: number;
  }): Promise<Product>;

  findProductByCategoryId(categoryId: string): Promise<Product[]>;

  findAllProducts(): Promise<Product[]>;

  findProducts( params: {
    query: productQueryDto;
    pagination: {
      skip: number;
      limit: number;
    };
    onlyActive: boolean;
  }): Promise<{products: Product[]; totalItems: number;}>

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

  getProductByIdAndSellerId(
    productId: string,
    sellerId: string,
  ): Promise<Product | null>;
  
  toggleActiveProduct(productId: string, isActive: boolean): Promise<Product>;

  findAllActiveProducts(): Promise<Product[]>;
}

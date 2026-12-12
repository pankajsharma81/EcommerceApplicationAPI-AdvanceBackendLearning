import { Product } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { IProductRepository } from "./product.interface.js";
import { productQueryDto } from "./product.schema.js";

export class ProductRepository implements IProductRepository {
  async createProduct(data: {
    userId: string;
    categoryId: string;
    name: string;
    description?: string;
    imageUrls: string[];
    price: number;
    stock: number;
  }): Promise<Product> {
    const newProduct = await prisma.product.create({
      data,
    });
    return newProduct;
  }

  async findProductByName(name: string): Promise<Product | null> {
    const product = await prisma.product.findFirst({
      where: {
        name,
      },
    });
    return product;
  }

  async findProductByCategoryId(categoryId: string): Promise<Product[]> {
    const product = await prisma.product.findMany({
      where: {
        categoryId,
        isActive: true
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    return product;
  }

  async findAllProducts(): Promise<Product[]> {
    const products = await prisma.product.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });
    return products;
  }

  async findProducts({query, pagination, onlyActive}: { query: productQueryDto; pagination: { skip: number; limit: number; }; onlyActive: boolean; }): Promise<{ products: Product[]; totalItems: number; }> {
    const {search, categoryId, minPrice, maxPrice, inStock, sortBy, sortOrder} = query;

    const where = {
      ...( onlyActive && { isActive: true }),
      ...( categoryId && {categoryId}),
      ...( search && {
        OR:[
          {
            name: {
              contains: search,
              mode: "insensitive" as const,
            }
          },
          {
            description: {
              contains: search,
              mode: "insensitive" as const,
            }
          }
        ]
      }),
      
      ...((minPrice !== undefined || maxPrice !== undefined) && {
        price:{
          ...(minPrice !== undefined && {gte: minPrice}),
          ...(maxPrice !== undefined && {lte: maxPrice}),
        }
      }),

      ...(inStock !== undefined && {
        stock: inStock ? {gt:0} : {equals:0}
      }),

    }
      const [products, totalItems] = await Promise.all([
        prisma.product.findMany({
          where,
          skip: pagination.skip,
          take: pagination.limit,
          orderBy: {
            [sortBy]: sortOrder
          }
        }),

        prisma.product.count({
          where
        }),
      ])

      return{
        products,
        totalItems
      }
  }

  async findProductById(id: string): Promise<Product | null> {
    return await prisma.product.findUnique({
      where: {
        id,
      },
    });
  }

  async updateProduct(
    id: string,
    data: {
      categoryId?: string;
      name?: string;
      description?: string;
      stock?: number;
      price?: number;
      imageUrls?: string[];
    },
  ): Promise<Product> {
    const product = await prisma.product.update({
      where: {
        id,
      },
      data,
    });
    return product;
  }

  async getProductByIdAndSellerId(productId: string, userId: string): Promise<Product | null> {
    const product = await prisma.product.findFirst({
      where:{
        id: productId,
        userId,
      }
    })
    return product;
  }

  async toggleActiveProduct(productId: string, isActive: boolean): Promise<Product> {
    const product = await prisma.product.update({
      where:{
        id: productId
      },
      data: {
        isActive
      }
    })
    return product;
  }

  async findAllActiveProducts(): Promise<Product[]> {
    const products = await prisma.product.findMany({
      where: {
        isActive: true
      },
      orderBy:{
        createdAt: "desc"
      }
    })
    return products;
  }
}

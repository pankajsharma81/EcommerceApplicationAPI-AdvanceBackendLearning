import { createHash } from "node:crypto";
import { AppError } from "../../utils/app-error.js";
import { deleteFromCloudinary, uploadToCloudinary } from "../../utils/cloudinary.helper.js";
import { getPagination, getPaginationMeta } from "../../utils/pagination.js";

import { ICategoryRepository } from "../category/category.interface.js";
import { IProductRepository } from "./product.interface.js";
import { mapProductResponse } from "./product.mapper.js";
import { ProductResponse } from "./product.response.js";
import { createProductDto, productQueryDto, updateProductDto } from "./product.schema.js";
import { deleteCacheGroup, getCache, setCache } from "../../utils/cache.helper.js";

const PRODUCT_CACHE_TTL = 300;

type productListResponse = {
  products: ProductResponse[];
  pagination: ReturnType<typeof getPaginationMeta>;
}

const createProductCacheKey = (prefix: string, query: productQueryDto): string => {
  const queryHash = createHash("sha256").update(JSON.stringify(query)).digest("hex");

  return `${prefix}:${queryHash}`;
}

const ACTIVE_PRODUCTS_CACHE_GROUP = "products:active:keys";

const getCategoryProductsCacheGroup = (categoryId: string): string => `products:category:${categoryId}:keys`;

export class ProductService {
  constructor(
    private readonly productRepository: IProductRepository,
    private readonly categoryRepository: ICategoryRepository,
  ) {}

  private async invalidateProductListCaches(categoryIds: string[]):Promise<void> {
    const group = [
      deleteCacheGroup(ACTIVE_PRODUCTS_CACHE_GROUP),
      ...[...new Set(categoryIds)].map((categoryIds) => deleteCacheGroup(getCategoryProductsCacheGroup(categoryIds)))
    ]
    await Promise.all(group);
  }

  async createProduct(body: createProductDto, userId: string, images: Buffer[]) {
    const { name, description, price, stock, categoryId } = body;

    if(!images || images.length === 0){
      throw new AppError("At least one product image is required", 400);
    }

    const existingProduct =
      await this.productRepository.findProductByName(name);

    if (existingProduct) {
      throw new AppError("Product already exists", 409);
    }

    const existingCategory =
      await this.categoryRepository.findCategoryById(categoryId);

    if (!existingCategory) {
      throw new AppError("Category not found", 404);
    }


    const imageUrls: string[] = await Promise.all(
      images.map((image) =>uploadToCloudinary(image))
    )

    const newProduct = await this.productRepository.createProduct({
      userId,
      categoryId,
      name,
      description,
      imageUrls,
      price,
      stock,
    });

    await this.invalidateProductListCaches([categoryId])

    return {
      product: mapProductResponse(newProduct),
    };
  }

  async getProductsByCategoryId(categoryId: string, query: productQueryDto){

    const existingCategory = await this.categoryRepository.findCategoryById(categoryId);

    if(!existingCategory){
      throw new AppError("Category not found", 404)
    }

    const normalizedQuery = {
      ...query, categoryId
    }

    const cacheKey = createProductCacheKey(`products:category:${categoryId}`,normalizedQuery)

    // 1. check Redis
    const cachedProducts = await getCache<productListResponse>(cacheKey);

    if(cachedProducts !== null){
      return cachedProducts;
    }

    // 2. cache miss: fetch from PostgreSQL
    const pagination = getPagination({
      page: query.page,
      limit: query.limit
    });

    const result = await this.productRepository.findProducts({
      query: normalizedQuery,
      pagination,
      onlyActive: true
    });

    const response: productListResponse = {
      products: result.products.map(mapProductResponse),
      pagination: getPaginationMeta({
        page: pagination.page,
        limit: pagination.limit,
        totalItems: result.totalItems
      })
    }

    // 3. Store in Redis
    await setCache(cacheKey, response, PRODUCT_CACHE_TTL, getCategoryProductsCacheGroup(categoryId));

    return response;
  }

  async getAllProducts(query: productQueryDto){
    const pagination = getPagination({
      page: query.page,
      limit: query.limit
    });

    const result = await this.productRepository.findProducts({
      query,
      pagination,
      onlyActive: false,
    });

    return {
      products: result.products.map(mapProductResponse),
      pagination: getPaginationMeta({
        page: pagination.page,
        limit: pagination.limit,
        totalItems: result.totalItems
      })
    }
  }

  async updateProduct(productId: string, body: updateProductDto, userId: string, images: Buffer[]){
    const {name, description, price, stock, categoryId} = body;

    const existingProduct = await this.productRepository.getProductByIdAndSellerId(productId, userId)

    if(!existingProduct){
      throw new AppError("Product not found or you are not allowed to update it", 404)
    }

    // check category only if categoryId is provided
    if(categoryId){
      const existingCategory = await this.categoryRepository.findCategoryById(categoryId);

      if(!existingCategory){
        throw new AppError("Category not found", 404)
      }
    }

    // upload new images only when provided
    let imageUrls: string[] | undefined

    if(images.length > 0){
      // 1. Upload new images
      imageUrls = await Promise.all(
        images.map((image)=> uploadToCloudinary(image))
      )
    }

    let updatedProduct;

    try {
      // 2. Update database
      updatedProduct = await this.productRepository.updateProduct(productId, {
        name,
        description,
        price,
        stock,
        categoryId,
        ...(imageUrls && {imageUrls} )
      });
    } catch (error) {
      // If BD updated fails, cleanup newly uploaded images
      if(imageUrls){
        await Promise.allSettled(
          imageUrls.map((url)=> deleteFromCloudinary(url))
        )
      }
      throw error;
    }

    // 3. Delete old images only after DB update succeeds
    if(imageUrls){
      const deleteResults = await Promise.allSettled(
        existingProduct.imageUrls.map((url) => deleteFromCloudinary(url))
      );

      deleteResults.forEach((result) => {
        if(result.status === "rejected"){
          console.error("Failed to delete old product image:", result.reason);
        }
      })
    }

    await this.invalidateProductListCaches([existingProduct.categoryId, updatedProduct.categoryId])

    return {
      product: mapProductResponse(updatedProduct)
    }
  }

  async deleteProduct(productId: string, userId: string){
    const existingProduct = await this.productRepository.getProductByIdAndSellerId(productId, userId);

    if(!existingProduct){
      throw new AppError("Product not found or you are not allowed to delete it", 404)
    }

    const updateProduct = await this.productRepository.toggleActiveProduct(productId, false);

    await this.invalidateProductListCaches([existingProduct.categoryId])

    return {
      product: mapProductResponse(updateProduct)
    }
  }

  async toggleActiveProduct(productId: string, userId: string){
    const existingProduct = await this.productRepository.getProductByIdAndSellerId(productId, userId)

    if(!existingProduct){
      throw new AppError("Product not found or you are not allowed to update it", 404)
    }

    const updateProduct = await this.productRepository.toggleActiveProduct(productId, !existingProduct.isActive)

    await this.invalidateProductListCaches([updateProduct.categoryId])

    return {
      product: mapProductResponse(updateProduct)
    }
  }

  async getAllActiveProducts(query: productQueryDto){

    const cacheKey = createProductCacheKey("product: active", query)

    // 1. cache Redis
    const cachedProducts = await getCache<productListResponse>(cacheKey);

    if(cachedProducts !== null){
      return cachedProducts
    }

    // 2. Cache miss: fetch from PostgreSQL
    const pagination = getPagination({
      page: query.page,
      limit: query.limit
    })

    const result = await this.productRepository.findProducts({
      query,
      pagination,
      onlyActive: true
    });

    const response: productListResponse = {
      products: result.products.map(mapProductResponse),
      pagination: getPaginationMeta({
        page: pagination.page,
        limit: pagination.limit,
        totalItems: result.totalItems
      })
    }

    // 3. Stor in Redis
    await setCache(cacheKey, response, PRODUCT_CACHE_TTL, ACTIVE_PRODUCTS_CACHE_GROUP);

    return response;
  }

}

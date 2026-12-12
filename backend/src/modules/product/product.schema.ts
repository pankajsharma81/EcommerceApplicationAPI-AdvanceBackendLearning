import { z } from "zod";

export const productQuerySchema = z
  .object({
    search: z.string().trim().min(3).optional(),

    categoryId: z.string().uuid("Invalid category ID").optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    inStock: z
      .enum(["true", "false"])
      .transform((value) => value === "true")
      .optional(),

    sortBy: z.enum(["createdAt", "price", "name"]).default("createdAt"),
    sortOrder: z.enum(["asc", "desc"]).default("desc"),

    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(10),
  })
  .refine(
    (data) =>
      data.minPrice === undefined ||
      data.maxPrice === undefined ||
      data.minPrice <= data.maxPrice,
    {
      message: "minPrice cannot be greater than maxPrice",
      path: ["minPrice"],
    },
  );

export const createProductSchema = z.object({
  categoryId: z.string().uuid("Invalid category ID"),
  name: z.string().trim().min(1, "Product name is required").max(100),
  description: z.string().trim().optional(),
  price: z.coerce.number().positive("Price must be greater than 0"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
});

export const updateProductSchema = z.object({
  categoryId: z.string().uuid("Invalid Category Id").optional(),
  name: z
    .string()
    .trim()
    .min(1, "Product name is required")
    .max(100)
    .optional(),
  description: z.string().trim().optional(),
  price: z.coerce.number().positive("Price must be greater than 0").optional(),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative").optional(),
});


export type productQueryDto = z.infer<typeof productQuerySchema>;
export type createProductDto = z.infer<typeof createProductSchema>;
export type updateProductDto = z.infer<typeof updateProductSchema>;

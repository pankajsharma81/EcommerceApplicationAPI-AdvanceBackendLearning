import { z } from "zod";

export const createOrderSchema = z.object({
    addressId: z.string().uuid("Invalid address ID"),
    
    items: z.array(
        z.object({
            productId: z.string().uuid("Invalid product ID"),
            quantity: z.number().int().positive("Quantity must be greater than 0")
        })
    ).min(1, "At least one product is required")
});

export const updateOrderStatusSchema = z.object({
    status: z.enum(["PENDING", "DELIVERED", "CANCELLED"])
});

export type createOrderDto = z.infer<typeof createOrderSchema>
export type updateOrderStatusDto = z.infer<typeof updateOrderStatusSchema>
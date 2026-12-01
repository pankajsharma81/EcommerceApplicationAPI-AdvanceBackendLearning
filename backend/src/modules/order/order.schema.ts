import { z } from "zod";

export const createOrderSchema = z.object({
    items: z.array(
        z.object({
            productId: z.string().uuid("Invalid product ID"),
            quantity: z.number().int().positive("Quantity must be greater than 0")
        })
    ).min(1, "At least one product is required")
});

export type createOrderDto = z.infer<typeof createOrderSchema>
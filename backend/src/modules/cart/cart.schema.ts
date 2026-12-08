import {z} from "zod";

export const addCartItemSchema = z.object({
    productId: z.string().uuid("Invalid Product Id"),
    quantity: z.number().int("Quantity must be a integer").positive("Quantity must be greater than 0")
});

export const updateCartItemSchema = z.object({
    quantity: z.number().int("Quantity must be a integer").positive("Quantity must be greater than 0")
})

export type addCartItemDto = z.infer<typeof addCartItemSchema>;
export type updateCartItemDto = z.infer<typeof updateCartItemSchema>;
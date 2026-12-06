import {z} from "zod";

export const createAddressSchema = z.object({
    addressType: z.string().trim().min(1, "Address Type is required"),
    addressLine: z.string().trim().min(1, "Address is required"),
    addressLine2: z.string().trim().optional().nullable(),
    city: z.string().trim().min(1, "City is required"),
    state: z.string().trim().min(1, "State is required"),
    postalCode: z.string().trim().min(1, "postalCode is required"),
    country: z.string().trim().min(1, "Country is required")
});

export const updateAddressSchema = z.object({
    addressType: z.string().trim().min(1).optional(),
    addressLine: z.string().trim().min(1).optional(),
    addressLine2: z.string().trim().optional().nullable(),
    city: z.string().trim().min(1).optional(),
    state: z.string().trim().min(1).optional(),
    postalCode: z.string().trim().min(1).optional(),
    country: z.string().trim().min(1).optional(),
}).refine( data => Object.keys(data).length > 0, {message: "At least one field is required"})

export type createAddressDto = z.infer<typeof createAddressSchema>
export type updateAddressDto = z.infer<typeof updateAddressSchema>
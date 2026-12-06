import { Address } from "../../../generated/prisma/client.js";
import { AddressResponse } from "./address.response.js";

export const addressMapper = (address: Address): AddressResponse => {
    return {
        id: address.id,
        userId: address.userId,
        addressType: address.addressType,
        addressLine: address.addressLine,
        addressLine2: address.addressLine2,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
        createdAt: address.createdAt,
        updatedAt: address.updatedAt
    }
}
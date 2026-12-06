import { Address } from "../../../generated/prisma/client.js";
import { createAddressDto, updateAddressDto } from "./address.schema.js";

export interface IAddressRepository {
    createAddress(userId: string, data: createAddressDto): Promise<Address>

    getAddressByUserId(userId: string): Promise<Address[]>

    getAddressByUserIdAndAddressId(userId: string, addressId: string): Promise<Address | null>
    updateAddress(addressId: string, data: updateAddressDto): Promise<Address>

    deleteAddress(addressId: string): Promise<Address>
}
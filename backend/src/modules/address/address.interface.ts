import { Address } from "../../../generated/prisma/client.js";
import { createAddressDto } from "./address.schema.js";

export interface IAddressRepository {
    createAddress(userId: string, data: createAddressDto): Promise<Address>
}
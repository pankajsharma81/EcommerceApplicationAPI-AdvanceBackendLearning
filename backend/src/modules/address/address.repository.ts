import { Address } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { IAddressRepository } from "./address.interface.js";
import { createAddressDto } from "./address.schema.js";

export class AddressRepository implements IAddressRepository{
    async createAddress(userId: string, data: createAddressDto): Promise<Address> {
        const address = await prisma.address.create({
            where: {
                userId,
            },
            data: {
                ...data
            }
        })
    }
}
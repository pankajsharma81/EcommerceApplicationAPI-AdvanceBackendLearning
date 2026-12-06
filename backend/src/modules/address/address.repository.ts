import { Address } from "../../../generated/prisma/client.js";
import { prisma } from "../../lib/prisma.js";
import { IAddressRepository } from "./address.interface.js";
import { createAddressDto, updateAddressDto } from "./address.schema.js";

export class AddressRepository implements IAddressRepository{
    async createAddress(userId: string, data: createAddressDto): Promise<Address> {
        const address = await prisma.address.create({
            data: {
                ...data,
                userId
            }
        })
        return address;
    }

    async getAddressByUserId(userId: string): Promise<Address[]> {
        const address = await prisma.address.findMany({
            where: {
                userId
            },
            orderBy: {
                createdAt: "desc"
            }
        })
        return address;
    }

    async getAddressByUserIdAndAddressId(userId: string, addressId: string): Promise<Address | null> {
        const address = await prisma.address.findUnique({
            where: {
                id: addressId,
                userId
            }
        })
        return address
    }

    async updateAddress(addressId: string, data: updateAddressDto): Promise<Address> {
        const address = await prisma.address.update({
            where: {
                id: addressId
            },
            data
        });
        return address
    }

    async deleteAddress(addressId: string): Promise<Address> {
        const address = await prisma.address.delete({
            where: {
                id: addressId
            }
        })
        return address
    }
}
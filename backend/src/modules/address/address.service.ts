import { AppError } from "../../utils/app-error.js";
import { IAddressRepository } from "./address.interface.js";
import { addressMapper } from "./address.mapper.js";
import { createAddressDto, updateAddressDto } from "./address.schema.js";

export class AddressService {
    constructor (private readonly addressRepository: IAddressRepository ) {};

    async createAddress(userId: string, data: createAddressDto) {
        const address = await this.addressRepository.createAddress(userId, data);

        return addressMapper(address)
    }

    async getAllAddress(userId: string) {
        const addresses = await this.addressRepository.getAddressByUserId(userId);

        return addresses.map(address => addressMapper(address))
    }

    async updateAddress(userId: string, addressId: string, data: updateAddressDto){
        const existingAddress = await this.addressRepository.getAddressByUserIdAndAddressId(userId, addressId);

        if(!existingAddress){
            throw new AppError("Address not found", 404)
        }
        
        const updatedAddress = await this.addressRepository.updateAddress(
            addressId, data
        )

        return addressMapper(updatedAddress)
    }
    
    async deleteAddress(userId: string, addressId: string) {
        
        const existingAddress = await this.addressRepository.getAddressByUserIdAndAddressId(userId, addressId);
        
        if(!existingAddress){
            throw new AppError("Address not found", 404)
        }

        const deletedAddress = await this.addressRepository.deleteAddress(
            addressId
        )

        return addressMapper(deletedAddress)
    }
}
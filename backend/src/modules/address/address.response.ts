export interface AddressResponse {
    id: string;
    userId: string;
    addressType: string;
    addressLine: string;
    addressLine2: string | null;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    createdAt: Date;
    updatedAt: Date;
}
export interface AddCartItemResponse {
    id: string;
    cartId: string;
    productId: string;
    quantity: number;

    product: {
        id: string;
        name: string;
        description: string | null;
        imageUrl: string[];
        price: number;
        isActive: boolean;
    };

    createdAt: Date;
    updatedAt: Date;
}

export interface GetMyCartResponse {
    id: string | null;
    totalPrice: number;
    totalItems: number;

    items: {
        id: string;
        productId: string;
        quantity: number;
        price: number;
        subTotal: number;

        product: {
            id: string;
            name: string;
            description: string | null;
            imageUrls: string[];
            stock: number;
            isActive: boolean
        }
    }[];
}
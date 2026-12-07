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
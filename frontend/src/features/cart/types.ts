export interface CartItem {
  productId: number;
  productName: string;
  productSlug: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  totalPrice: number;
  colorId?: number | null;
  colorName?: string | null;
}

export interface CartData {
  items: CartItem[];
  totalQuantity: number;
  totalAmount: number;
}

export interface AddToCartRequest {
  productId: number;
  quantity: number;
  colorId?: number | null;
}

export interface UpdateCartItemRequest {
  quantity: number;
  colorId?: number | null;
}

export interface CartApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: string[];
  };
}

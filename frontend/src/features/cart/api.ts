import apiClient from "@/lib/api-client";
import {
  AddToCartRequest,
  CartApiResponse,
  CartData,
  UpdateCartItemRequest,
} from "./types";

export const getCartApi = async (): Promise<CartData> => {
  const res = (await apiClient.get("/cart")) as unknown as CartApiResponse<CartData>;
  return res.data;
};

export const addToCartApi = async (req: AddToCartRequest): Promise<CartData> => {
  const res = (await apiClient.post("/cart/items", req)) as unknown as CartApiResponse<CartData>;
  return res.data;
};

export const updateCartItemApi = async (
  productId: number,
  req: UpdateCartItemRequest
): Promise<CartData> => {
  const res = (await apiClient.put(`/cart/items/${productId}`, req)) as unknown as CartApiResponse<CartData>;
  return res.data;
};

export const removeCartItemApi = async (productId: number): Promise<CartData> => {
  const res = (await apiClient.delete(`/cart/items/${productId}`)) as unknown as CartApiResponse<CartData>;
  return res.data;
};

"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  addToCartApi,
  getCartApi,
  removeCartItemApi,
  updateCartItemApi,
} from "../api";
import { AddToCartRequest, UpdateCartItemRequest } from "../types";

export const CART_QUERY_KEY = ["cart"] as const;

export function useCart() {
  const queryClient = useQueryClient();

  const {
    data: cart,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: getCartApi,
    retry: 1,
    staleTime: 1000 * 30, // 30s
  });

  const addToCartMutation = useMutation({
    mutationFn: (req: AddToCartRequest) => addToCartApi(req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });

  const updateQuantityMutation = useMutation({
    mutationFn: ({
      productId,
      req,
    }: {
      productId: number;
      req: UpdateCartItemRequest;
    }) => updateCartItemApi(productId, req),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });

  const removeItemMutation = useMutation({
    mutationFn: (productId: number) => removeCartItemApi(productId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_QUERY_KEY });
    },
  });

  const items = cart?.items || [];
  const totalQuantity = cart?.totalQuantity || 0;
  const totalAmount = cart?.totalAmount || 0;

  return {
    cart,
    items,
    totalQuantity,
    totalAmount,
    isLoading,
    isError,
    error,
    refetch,
    // Mutations & Actions
    addToCart: addToCartMutation.mutateAsync,
    isAddingToCart: addToCartMutation.isPending,
    addToCartError: addToCartMutation.error,
    updateQuantity: (productId: number, req: UpdateCartItemRequest) =>
      updateQuantityMutation.mutateAsync({ productId, req }),
    isUpdatingQuantity: updateQuantityMutation.isPending,
    removeItem: removeItemMutation.mutateAsync,
    isRemovingItem: removeItemMutation.isPending,
  };
}

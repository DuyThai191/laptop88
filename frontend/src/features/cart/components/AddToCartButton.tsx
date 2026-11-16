"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2 } from "lucide-react";
import { useCart } from "../hooks/useCart";

interface AddToCartButtonProps {
  productId: number;
  colorId?: number | null;
  quantity?: number;
  stock?: number;
  className?: string;
  variant?: "primary" | "secondary" | "icon";
  onSuccess?: () => void;
}

export default function AddToCartButton({
  productId,
  colorId,
  quantity = 1,
  stock,
  className = "",
  variant = "primary",
  onSuccess,
}: AddToCartButtonProps) {
  const router = useRouter();
  const { addToCart, isAddingToCart } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isOutOfStock = stock !== undefined && stock <= 0;

  const handleAdd = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setErrorMessage(null);

    if (isOutOfStock) return;

    try {
      await addToCart({
        productId,
        quantity,
        colorId: colorId ?? null,
      });

      setJustAdded(true);
      if (onSuccess) onSuccess();

      setTimeout(() => {
        setJustAdded(false);
      }, 2000);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể thêm vào giỏ hàng";
      if (msg.includes("401") || msg.toLowerCase().includes("đăng nhập") || msg.toLowerCase().includes("unauthorized")) {
        alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.");
        router.push("/dang-nhap");
      } else {
        setErrorMessage(msg);
        alert(msg);
      }
    }
  };

  if (isOutOfStock) {
    return (
      <button
        disabled
        className={`h-11 px-4 bg-gray-200 text-gray-500 text-xs font-semibold rounded-md cursor-not-allowed flex items-center justify-center gap-1.5 ${className}`}
      >
        <span>Hết hàng</span>
      </button>
    );
  }

  if (variant === "icon") {
    return (
      <button
        onClick={handleAdd}
        disabled={isAddingToCart}
        title="Thêm vào giỏ hàng"
        className={`w-9 h-9 rounded-md border flex items-center justify-center transition-colors cursor-pointer ${
          justAdded
            ? "bg-green-50 text-green-600 border-green-300"
            : "bg-white border-gray-300 hover:border-red-600 hover:text-red-600 text-gray-700"
        } ${className}`}
      >
        {isAddingToCart ? (
          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
        ) : justAdded ? (
          <Check className="w-4 h-4 text-green-600" />
        ) : (
          <ShoppingCart className="w-4 h-4" />
        )}
      </button>
    );
  }

  if (variant === "secondary") {
    return (
      <button
        onClick={handleAdd}
        disabled={isAddingToCart}
        className={`h-11 px-4 border rounded-md flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
          justAdded
            ? "bg-green-50 text-green-700 border-green-300"
            : "bg-white border-gray-300 hover:border-red-600 hover:text-red-600 text-gray-700"
        } ${className}`}
      >
        {isAddingToCart ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : justAdded ? (
          <>
            <Check className="w-4 h-4 text-green-600" />
            <span>Đã thêm!</span>
          </>
        ) : (
          <>
            <ShoppingCart className="w-4 h-4" />
            <span>Thêm vào giỏ</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      onClick={handleAdd}
      disabled={isAddingToCart}
      className={`h-11 px-6 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-2 transition-colors cursor-pointer ${
        justAdded ? "bg-green-600 hover:bg-green-700" : ""
      } ${className}`}
    >
      {isAddingToCart ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Đang thêm...</span>
        </>
      ) : justAdded ? (
        <>
          <Check className="w-4 h-4" />
          <span>Đã thêm vào giỏ!</span>
        </>
      ) : (
        <>
          <ShoppingCart className="w-4 h-4" />
          <span>Thêm vào giỏ</span>
        </>
      )}
    </button>
  );
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, Scale } from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { useCart } from "@/features/cart/hooks/useCart";
import { Product } from "@/types";

export default function AddToCartActions({
  productId,
  product,
}: {
  productId: number;
  product?: Product;
}) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const router = useRouter();
  const { addToCart } = useCart();
  const { compareItems, addToCompare, removeFromCompare } = useCompare();
  const isCompared = product ? compareItems.some((item) => item.id === product.id) : false;

  const handleToggleCompare = () => {
    if (!product) return;
    if (isCompared) {
      removeFromCompare(product.id);
    } else {
      const res = addToCompare(product);
      if (!res.success) {
        alert(res.message);
      }
    }
  };

  const handleAddToCart = async (redirectCheckout: boolean = false) => {
    setLoading(true);
    try {
      await addToCart({
        productId,
        quantity: 1,
      });

      if (redirectCheckout) {
        router.push("/thanh-toan");
      } else {
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Không thể thêm vào giỏ hàng";
      if (
        msg.includes("401") ||
        msg.toLowerCase().includes("đăng nhập") ||
        msg.toLowerCase().includes("unauthorized")
      ) {
        alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
        router.push("/dang-nhap");
      } else {
        alert(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => handleAddToCart(true)}
        disabled={loading}
        className="flex-1 h-11 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center transition-colors cursor-pointer"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          "Mua ngay (Giao tận nơi hoặc nhận tại cửa hàng)"
        )}
      </button>

      <button
        type="button"
        suppressHydrationWarning
        onClick={() => handleAddToCart(false)}
        disabled={loading}
        className={`h-11 px-4 border rounded-md flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
          added
            ? "bg-green-50 text-green-700 border-green-300"
            : "bg-white border-gray-300 hover:border-red-600 hover:text-red-600 text-gray-700"
        }`}
      >
        {added ? (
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

      {product && (
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleToggleCompare}
          className={`h-11 px-3 border rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer ${
            isCompared
              ? "bg-amber-50 text-amber-800 border-amber-400 font-semibold"
              : "bg-white border-gray-300 text-gray-600 hover:border-gray-400 hover:text-gray-900"
          }`}
          title={isCompared ? "Bỏ so sánh" : "Thêm vào so sánh"}
        >
          <Scale className="w-4 h-4 text-amber-600" />
          <span className="hidden sm:inline">
            {isCompared ? "Đã so sánh" : "So sánh"}
          </span>
        </button>
      )}
    </div>
  );
}

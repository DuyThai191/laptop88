"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2 } from "lucide-react";

export default function AddToCartActions({ productId }: { productId: number }) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const router = useRouter();

  const handleAddToCart = async (redirectCheckout: boolean = false) => {
    setLoading(true);
    try {
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      if (res.status === 401) {
        alert("Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng");
        router.push("/dang-nhap");
        return;
      }

      const data = await res.json();
      if (res.ok && data.success) {
        if (redirectCheckout) {
          router.push("/thanh-toan");
        } else {
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }
      } else {
        if (redirectCheckout) {
          router.push("/thanh-toan");
        } else {
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }
      }
    } catch {
      if (redirectCheckout) {
        router.push("/thanh-toan");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-3 mb-6">
      <button
        onClick={() => handleAddToCart(true)}
        disabled={loading}
        className="flex-1 h-11 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center transition-colors cursor-pointer"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Mua ngay (Giao tận nơi hoặc nhận tại cửa hàng)"}
      </button>

      <button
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
            <span>Thêm giỏ</span>
          </>
        )}
      </button>
    </div>
  );
}

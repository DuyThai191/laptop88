"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, Scale } from "lucide-react";
import { useCompare } from "@/lib/compare-context";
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
    const currentPath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/laptop";
    const redirectToLogin = () => {
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
      }
      router.push(`/dang-nhap?redirect=${encodeURIComponent(currentPath)}`);
    };

    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const authHeaders: Record<string, string> = token
        ? { Authorization: `Bearer ${token}` }
        : {};

      // 1. Kiểm tra trạng thái đăng nhập theo cơ chế auth hiện có (cookie access_token / Bearer)
      const authRes = await fetch("/api/users/me", {
        headers: authHeaders,
        credentials: "include",
      });

      if (authRes.status === 401 || authRes.status === 403 || !authRes.ok) {
        redirectToLogin();
        return;
      }

      const authData = await authRes.json().catch(() => null);
      if (!authData?.success || !authData?.data) {
        redirectToLogin();
        return;
      }

      // 2. Gọi API thêm sản phẩm vào giỏ hàng
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
          quantity: 1,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        redirectToLogin();
        return;
      }

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        window.dispatchEvent(new Event("cart-updated"));
        if (redirectCheckout) {
          router.push("/thanh-toan");
        } else {
          setAdded(true);
          setTimeout(() => setAdded(false), 2000);
        }
      } else {
        alert(
          data?.message ||
            data?.error?.message ||
            "Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại."
        );
      }
    } catch {
      alert("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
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
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Mua ngay (Giao tận nơi hoặc nhận tại cửa hàng)"}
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
            <span>Thêm giỏ</span>
          </>
        )}
      </button>

      {product && (
        <button
          type="button"
          suppressHydrationWarning
          onClick={handleToggleCompare}
          className={`h-11 px-4 border rounded-md flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
            isCompared
              ? "bg-red-50 text-red-600 border-red-300 font-bold"
              : "bg-white border-blue-200 text-blue-600 hover:bg-blue-50"
          }`}
          title="So sánh với sản phẩm khác"
        >
          <Scale className="w-4 h-4" />
          <span>{isCompared ? "Đã chọn so sánh" : "So sánh"}</span>
        </button>
      )}
    </div>
  );
}

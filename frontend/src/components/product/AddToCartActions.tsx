"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, Scale, AlertCircle } from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { Product } from "@/types";
import { blockNonDigitKeys, digitsOnly, borderClass, FIELD_ERROR_CLASS } from "@/lib/validation";

export default function AddToCartActions({
  productId,
  product,
}: {
  productId: number;
  product?: Product;
}) {
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [qtyText, setQtyText] = useState("1");
  const [qtyError, setQtyError] = useState("");
  const [actionError, setActionError] = useState("");
  const isOutOfStock = typeof product?.stock === "number" && product.stock <= 0;
  const maxStock = typeof product?.stock === "number" && product.stock > 0 ? product.stock : undefined;

  const checkQty = (text: string): string => {
    if (isOutOfStock) return "Sản phẩm hiện đã hết hàng.";
    const t = text.trim();
    if (t === "") return "Vui lòng nhập số lượng.";
    const n = parseInt(t, 10);
    if (!Number.isFinite(n) || n < 1) return "Số lượng phải lớn hơn hoặc bằng 1.";
    if (maxStock !== undefined && n > maxStock) return `Số lượng không được vượt quá tồn kho (${maxStock}).`;
    return "";
  };
  const router = useRouter();
  const { isInCompare, addToCompare } = useCompare();
  const isCompared = product ? isInCompare(product.id) : false;

  const handleToggleCompare = () => {
    if (!product) return;
    addToCompare(product);
  };

  const handleAddToCart = async (redirectCheckout: boolean = false) => {
    if (isOutOfStock) {
      return;
    }
    setActionError("");
    const qErr = checkQty(qtyText);
    if (qErr) {
      setQtyError(qErr);
      document.getElementById("quantity")?.focus();
      return;
    }
    const quantity = parseInt(qtyText.trim(), 10);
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

      // 2. Nếu bấm "Mua ngay": chuyển thẳng sang /thanh-toan kèm productId & quantity (KHÔNG thêm vào giỏ hàng)
      if (redirectCheckout) {
        router.push(`/thanh-toan?buyNow=1&productId=${productId}&quantity=${quantity}`);
        return;
      }

      // 3. Nếu bấm "Thêm giỏ": gọi API thêm sản phẩm vào giỏ hàng
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
          quantity,
        }),
      });

      if (res.status === 401 || res.status === 403) {
        redirectToLogin();
        return;
      }

      const data = await res.json().catch(() => null);
      if (res.ok && data?.success) {
        window.dispatchEvent(new Event("cart-updated"));
        setAdded(true);
        setTimeout(() => setAdded(false), 2000);
      } else {
        setActionError(
          data?.message ||
            data?.error?.message ||
            "Không thể thêm sản phẩm vào giỏ hàng. Vui lòng thử lại."
        );
      }
    } catch {
      setActionError("Không thể kết nối đến máy chủ. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-6">
    <div className="flex items-center gap-3">
      <input
        type="text"
        inputMode="numeric"
        name="quantity"
        id="quantity"
        aria-label="Số lượng"
        suppressHydrationWarning
        disabled={isOutOfStock || loading}
        value={isOutOfStock ? "0" : qtyText}
        onKeyDown={blockNonDigitKeys}
        onChange={(e) => {
          const cleaned = digitsOnly(e.target.value);
          setQtyText(cleaned);
          setQtyError("");
          setActionError("");
        }}
        className={`w-14 h-11 text-center text-sm font-semibold border rounded-md focus:outline-none ${
          isOutOfStock
            ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
            : `${borderClass(!!qtyError, "border-gray-300")} focus:border-red-600`
        }`}
      />
      <button
        type="button"
        suppressHydrationWarning
        onClick={() => handleAddToCart(true)}
        disabled={loading || isOutOfStock}
        className={`flex-1 h-11 font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center transition-colors ${
          isOutOfStock
            ? "bg-gray-200 text-gray-500 cursor-not-allowed"
            : "bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white cursor-pointer"
        }`}
      >
        {isOutOfStock ? (
          "TẠM HẾT HÀNG"
        ) : loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          "Mua ngay (Giao tận nơi hoặc nhận tại cửa hàng)"
        )}
      </button>

      <button
        type="button"
        suppressHydrationWarning
        onClick={() => handleAddToCart(false)}
        disabled={loading || isOutOfStock}
        className={`h-11 px-4 border rounded-md flex items-center gap-1.5 text-xs font-semibold transition-colors ${
          isOutOfStock
            ? "bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed"
            : added
            ? "bg-green-50 text-green-700 border-green-300 cursor-pointer"
            : "bg-white border-gray-300 hover:border-red-600 hover:text-red-600 text-gray-700 cursor-pointer"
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
    {qtyError && <p className={FIELD_ERROR_CLASS}>{qtyError}</p>}
    {actionError && (
      <div className="mt-2.5 flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm rounded-md px-3 py-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{actionError}</span>
      </div>
    )}
    </div>
  );
}

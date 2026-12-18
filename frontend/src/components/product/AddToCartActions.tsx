"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, Check, Loader2, Scale, AlertCircle, Palette } from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { Product, ProductColor } from "@/types";
import { blockNonDigitKeys, digitsOnly, borderClass, FIELD_ERROR_CLASS } from "@/lib/validation";

function resolveColorDot(name: string): string {
  const cLower = name.toLowerCase();
  if (cLower.includes("đen") || cLower.includes("black")) return "bg-gray-900";
  if (cLower.includes("bạc") || cLower.includes("silver")) return "bg-slate-300";
  if (cLower.includes("xám") || cLower.includes("grey") || cLower.includes("gray")) return "bg-stone-500";
  if (cLower.includes("trắng") || cLower.includes("white")) return "bg-white";
  if (cLower.includes("xanh") || cLower.includes("blue")) return "bg-blue-600";
  if (cLower.includes("vàng") || cLower.includes("gold")) return "bg-amber-400";
  if (cLower.includes("hồng") || cLower.includes("pink")) return "bg-pink-400";
  return "bg-red-600";
}

export default function AddToCartActions({
  productId,
  product,
}: {
  productId: number;
  product?: Product;
}) {
  const colorVariants: ProductColor[] = useMemo(() => {
    if (product?.colorVariants && product.colorVariants.length > 0) {
      return product.colorVariants;
    }
    return [];
  }, [product?.colorVariants]);

  const initialColorId = useMemo(() => {
    if (colorVariants.length === 0) return undefined;
    const firstInStock = colorVariants.find((c) => c.stock > 0);
    return (firstInStock ?? colorVariants[0]).id;
  }, [colorVariants]);

  const [selectedColorId, setSelectedColorId] = useState<number | undefined>(initialColorId);
  const [loading, setLoading] = useState(false);
  const [added, setAdded] = useState(false);
  const [qtyText, setQtyText] = useState("1");
  const [qtyError, setQtyError] = useState("");
  const [actionError, setActionError] = useState("");

  const selectedColor = useMemo(() => {
    if (colorVariants.length === 0) return undefined;
    return colorVariants.find((c) => c.id === selectedColorId) ?? colorVariants[0];
  }, [colorVariants, selectedColorId]);

  const effectiveStock =
    selectedColor !== undefined
      ? selectedColor.stock
      : typeof product?.stock === "number"
        ? product.stock
        : 0;

  const isOutOfStock = effectiveStock <= 0;
  const maxStock = effectiveStock > 0 ? effectiveStock : undefined;

  const checkQty = (text: string): string => {
    if (isOutOfStock) {
      return selectedColor
        ? `Màu "${selectedColor.name}" hiện đã hết hàng.`
        : "Sản phẩm hiện đã hết hàng.";
    }
    const t = text.trim();
    if (t === "") return "Vui lòng nhập số lượng.";
    const n = parseInt(t, 10);
    if (!Number.isFinite(n) || n < 1) return "Số lượng phải lớn hơn hoặc bằng 1.";
    if (maxStock !== undefined && n > maxStock) {
      return `Số lượng không được vượt quá tồn kho (${maxStock}).`;
    }
    return "";
  };

  const router = useRouter();
  const { isInCompare, addToCompare } = useCompare();
  const isCompared = product ? isInCompare(product.id) : false;

  const handleToggleCompare = () => {
    if (!product) return;
    addToCompare(product);
  };

  const handleSelectColor = (color: ProductColor) => {
    setSelectedColorId(color.id);
    setQtyError("");
    setActionError("");
    if (color.stock > 0) {
      const currentQty = parseInt(qtyText, 10);
      if (!Number.isFinite(currentQty) || currentQty < 1) {
        setQtyText("1");
      } else if (currentQty > color.stock) {
        setQtyText(String(color.stock));
      }
    }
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

      // Mua ngay: chuyển thẳng sang /thanh-toan kèm productId, colorId & quantity
      if (redirectCheckout) {
        const colorParam = selectedColor ? `&colorId=${selectedColor.id}` : "";
        router.push(`/thanh-toan?buyNow=1&productId=${productId}${colorParam}&quantity=${quantity}`);
        return;
      }

      // Thêm vào giỏ hàng theo màu đã chọn (maMau)
      const res = await fetch("/api/cart/items", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...authHeaders,
        },
        credentials: "include",
        body: JSON.stringify({
          productId,
          colorId: selectedColor?.id,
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
      {/* Bộ chọn màu sắc kèm tồn kho riêng từng màu từ CSDL MauSac */}
      {colorVariants.length > 0 && (
        <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
          <div className="text-xs text-gray-700 font-semibold mb-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-red-600" />
              <span>Chọn màu sắc:</span>
            </div>
            {selectedColor && (
              <span
                className={`font-bold text-[11px] px-2 py-0.5 rounded border ${
                  selectedColor.stock > 0
                    ? "text-emerald-700 bg-emerald-50 border-emerald-200"
                    : "text-red-700 bg-red-50 border-red-200"
                }`}
              >
                {selectedColor.stock > 0
                  ? `${selectedColor.name} — Còn ${selectedColor.stock} máy`
                  : `${selectedColor.name} — Tạm hết hàng`}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {colorVariants.map((c) => {
              const isSelected = selectedColor?.id === c.id;
              const isColorOut = c.stock <= 0;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => handleSelectColor(c)}
                  className={`px-2.5 py-1.5 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
                    isSelected
                      ? "bg-red-50 border-red-600 text-red-700 ring-1 ring-red-500/30"
                      : isColorOut
                        ? "bg-gray-100 border-gray-200 text-gray-400 line-through hover:border-gray-300"
                        : "bg-white border-gray-300 text-gray-800 hover:border-red-400"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full border border-gray-300 shrink-0 ${resolveColorDot(c.name)}`}
                  />
                  <span>{c.name}</span>
                  <span className="text-[10px] opacity-75">({c.stock})</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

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

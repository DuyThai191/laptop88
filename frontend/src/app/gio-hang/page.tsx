"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Trash2,
  ArrowRight,
  ShoppingCart,
  ChevronLeft,
  Tag,
  AlertCircle,
  CheckCircle2,
  X,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface CartItem {
  id: number;
  name: string;
  slug: string;
  price: number;
  quantity: number;
  stock: number;
  imageUrl?: string;
}

interface AppliedPromotion {
  promotionId: number;
  code: string;
  name: string;
  discountPercent: number;
  discountAmount: number;
}

const PROMO_STORAGE_KEY = "applied_promotion";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [qtyInputs, setQtyInputs] = useState<Record<number, string>>({});
  const [itemWarnings, setItemWarnings] = useState<Record<number, string>>({});
  const [authChecked, setAuthChecked] = useState(false);

  // Mã khuyến mãi
  const [promoCode, setPromoCode] = useState("");
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromotion | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState<string | null>(null);

  const getAuthHeaders = (withJson = false): Record<string, string> => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      ...(withJson ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  const syncQtyInputs = (list: CartItem[]) => {
    const map: Record<number, string> = {};
    list.forEach((item) => {
      map[item.id] = String(item.quantity);
    });
    setQtyInputs(map);
  };

  const validatePromoWithBackend = useCallback(
    async (codeToApply: string, currentItems: CartItem[], silent = false) => {
      const trimmed = codeToApply.trim();
      if (!trimmed) {
        if (!silent) setPromoError("Vui lòng nhập mã khuyến mãi.");
        return;
      }

      const subtotal = currentItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
      setPromoLoading(true);
      if (!silent) setPromoError(null);

      try {
        const res = await fetch("/api/promotions/validate", {
          method: "POST",
          headers: getAuthHeaders(true),
          credentials: "include",
          body: JSON.stringify({
            code: trimmed,
            subtotal,
            items: currentItems.map((i) => ({
              productId: i.id,
              unitPrice: i.price,
              quantity: i.quantity,
            })),
          }),
        });

        const data = await res.json().catch(() => null);
        if (res.ok && data?.success && data?.data) {
          const applied: AppliedPromotion = {
            promotionId: data.data.promotionId,
            code: data.data.code || trimmed,
            name: data.data.name,
            discountPercent: Number(data.data.discountPercent || 0),
            discountAmount: Number(data.data.discountAmount || 0),
          };
          setAppliedPromo(applied);
          setPromoCode(applied.code);
          setPromoError(null);
          sessionStorage.setItem(PROMO_STORAGE_KEY, JSON.stringify(applied));
        } else {
          const errMsg =
            data?.message ||
            data?.error?.message ||
            "Mã khuyến mãi không hợp lệ hoặc đã hết hạn.";
          setAppliedPromo(null);
          sessionStorage.removeItem(PROMO_STORAGE_KEY);
          if (!silent) setPromoError(errMsg);
        }
      } catch {
        if (!silent) {
          setPromoError("Không thể kiểm tra mã khuyến mãi. Vui lòng thử lại.");
        }
      } finally {
        setPromoLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetch("/api/cart", {
      headers: getAuthHeaders(),
      credentials: "include",
    })
      .then(async (res) => {
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("access_token");
          localStorage.removeItem("user");
          setItems([]);
          window.location.replace("/dang-nhap?redirect=/gio-hang");
          return null;
        }
        return res.ok ? res.json() : null;
      })
      .then((data) => {
        if (!data) return;
        let mapped: CartItem[] = [];
        if (data?.success && Array.isArray(data?.data?.items)) {
          mapped = data.data.items.map((i: any) => ({
            id: i.productId,
            name: i.productName,
            slug: i.productSlug || `product-${i.productId}`,
            price: Number(i.unitPrice || 0),
            quantity: Number(i.quantity || 1),
            stock: typeof i.stock === "number" ? i.stock : 99,
            imageUrl: i.imageUrl || "/images/products/dell-15.svg",
          }));
        }
        setItems(mapped);
        syncQtyInputs(mapped);

        // Khôi phục và xác thực lại mã khuyến mãi đã lưu (nếu có)
        if (mapped.length > 0) {
          try {
            const saved = sessionStorage.getItem(PROMO_STORAGE_KEY);
            if (saved) {
              const parsed: AppliedPromotion = JSON.parse(saved);
              if (parsed?.code) {
                setPromoCode(parsed.code);
                validatePromoWithBackend(parsed.code, mapped, true);
              }
            }
          } catch {
            sessionStorage.removeItem(PROMO_STORAGE_KEY);
          }
        } else {
          sessionStorage.removeItem(PROMO_STORAGE_KEY);
        }

        setAuthChecked(true);
      })
      .catch(() => {
        setItems([]);
        setAuthChecked(true);
      });
  }, [validatePromoWithBackend]);

  const setItemWarning = (id: number, message: string | null) => {
    setItemWarnings((prev) => {
      const next = { ...prev };
      if (message) next[id] = message;
      else delete next[id];
      return next;
    });
  };

  const commitQuantity = async (id: number, targetQty: number) => {
    const current = items.find((i) => i.id === id);
    if (!current) return;

    let normalizedQty = Number.isFinite(targetQty) ? Math.floor(targetQty) : 1;
    if (normalizedQty < 1) {
      normalizedQty = 1;
    }

    const maxStock = current.stock;
    if (maxStock > 0 && normalizedQty > maxStock) {
      setItemWarning(
        id,
        `Số lượng vượt quá tồn kho hiện có (còn ${maxStock} sản phẩm)`
      );
      normalizedQty = maxStock;
    } else if (maxStock <= 0) {
      setItemWarning(id, "Sản phẩm hiện đã hết hàng trong kho");
      setQtyInputs((prev) => ({ ...prev, [id]: String(current.quantity) }));
      return;
    } else {
      setItemWarning(id, null);
    }

    setQtyInputs((prev) => ({ ...prev, [id]: String(normalizedQty) }));

    if (normalizedQty === current.quantity) {
      return;
    }

    const prevItems = items;
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, quantity: normalizedQty } : item
    );
    setItems(nextItems);

    try {
      const res = await fetch(`/api/cart/items/${id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        credentials: "include",
        body: JSON.stringify({ quantity: normalizedQty }),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success) {
        // Hoàn trả số lượng cũ và hiện thông báo từ backend
        setItems(prevItems);
        setQtyInputs((prev) => ({ ...prev, [id]: String(current.quantity) }));
        setItemWarning(
          id,
          data?.message ||
            data?.error?.message ||
            `Số lượng vượt quá tồn kho hiện có (còn ${maxStock} sản phẩm)`
        );
        return;
      }

      // Đồng bộ lại tồn kho mới nhất nếu backend trả về
      if (Array.isArray(data?.data?.items)) {
        const updatedFromServer: CartItem[] = data.data.items.map((i: any) => ({
          id: i.productId,
          name: i.productName,
          slug: i.productSlug || `product-${i.productId}`,
          price: Number(i.unitPrice || 0),
          quantity: Number(i.quantity || 1),
          stock: typeof i.stock === "number" ? i.stock : 99,
          imageUrl: i.imageUrl || "/images/products/dell-15.svg",
        }));
        setItems(updatedFromServer);
        syncQtyInputs(updatedFromServer);
        if (appliedPromo) {
          validatePromoWithBackend(appliedPromo.code, updatedFromServer, true);
        }
      } else if (appliedPromo) {
        validatePromoWithBackend(appliedPromo.code, nextItems, true);
      }

      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      setItems(prevItems);
      setQtyInputs((prev) => ({ ...prev, [id]: String(current.quantity) }));
      setItemWarning(id, "Không thể cập nhật số lượng. Vui lòng thử lại.");
    }
  };

  const updateQuantity = async (id: number, delta: number) => {
    const current = items.find((i) => i.id === id);
    if (!current) return;
    const newQty = current.quantity + delta;

    if (newQty <= 0) {
      removeItem(id);
      return;
    }

    await commitQuantity(id, newQty);
  };

  const handleQtyInputChange = (id: number, rawValue: string) => {
    // Cho phép tạm trống khi người dùng đang xóa để gõ lại
    if (rawValue === "" || /^\d+$/.test(rawValue)) {
      setQtyInputs((prev) => ({ ...prev, [id]: rawValue }));
    }
  };

  const handleQtyInputCommit = (id: number) => {
    const raw = qtyInputs[id];
    const parsed = raw ? parseInt(raw, 10) : 1;
    commitQuantity(id, isNaN(parsed) || parsed < 1 ? 1 : parsed);
  };

  const removeItem = async (id: number) => {
    const nextItems = items.filter((item) => item.id !== id);
    setItems(nextItems);
    setItemWarning(id, null);

    try {
      await fetch(`/api/cart/items/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });
      window.dispatchEvent(new Event("cart-updated"));

      if (nextItems.length === 0) {
        setAppliedPromo(null);
        setPromoError(null);
        sessionStorage.removeItem(PROMO_STORAGE_KEY);
      } else if (appliedPromo) {
        validatePromoWithBackend(appliedPromo.code, nextItems, true);
      }
    } catch {
      // ignore
    }
  };

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    validatePromoWithBackend(promoCode, items, false);
  };

  const handleRemovePromo = () => {
    setAppliedPromo(null);
    setPromoCode("");
    setPromoError(null);
    sessionStorage.removeItem(PROMO_STORAGE_KEY);
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = appliedPromo ? Math.min(appliedPromo.discountAmount, totalAmount) : 0;
  const finalAmount = Math.max(0, totalAmount - discountAmount);

  if (!authChecked) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-gray-500">
        Đang kiểm tra phiên đăng nhập và tải giỏ hàng...
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold text-gray-900 mb-5 flex items-center gap-2">
        <ShoppingCart className="w-5 h-5 text-red-600" />
        <span>Giỏ hàng của bạn</span>
        <span className="text-xs font-normal text-gray-500">
          ({items.reduce((acc, i) => acc + i.quantity, 0)} sản phẩm)
        </span>
      </h1>

      {items.length > 0 ? (
        <div className="grid grid-cols-12 gap-6">
          {/* Item List (8 cols) */}
          <div className="col-span-12 lg:col-span-8 bg-white border border-gray-200 rounded-md p-4 divide-y divide-gray-100">
            {items.map((item) => (
              <div key={item.id} className="py-4 first:pt-0 last:pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-20 aspect-[4/3] bg-gray-50 border border-gray-100 rounded flex items-center justify-center shrink-0 overflow-hidden p-1">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[10px] text-gray-400">Ảnh SP</span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="text-xs font-bold text-gray-900 truncate">
                      <Link href={`/laptop/${item.slug}`} className="hover:text-red-600">
                        {item.name}
                      </Link>
                    </h3>
                    <div className="text-xs font-black text-red-600 mt-1">
                      {formatPrice(item.price)}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      Còn {item.stock} sản phẩm trong kho
                    </div>
                  </div>

                  {/* Bộ chọn số lượng: nút - | input nhập trực tiếp | nút + */}
                  <div className="flex items-center border border-gray-300 rounded-md overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, -1)}
                      className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={item.stock > 0 ? item.stock : undefined}
                      value={qtyInputs[item.id] ?? String(item.quantity)}
                      onChange={(e) => handleQtyInputChange(item.id, e.target.value)}
                      onBlur={() => handleQtyInputCommit(item.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.currentTarget.blur();
                        }
                      }}
                      aria-label={`Số lượng ${item.name}`}
                      className="w-11 h-7 text-center text-xs font-semibold text-gray-900 border-x border-gray-200 focus:outline-none focus:bg-red-50/30 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                    />
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.id, 1)}
                      className="w-7 h-7 flex items-center justify-center bg-gray-50 hover:bg-gray-100 text-gray-700 text-xs font-bold cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    className="text-gray-400 hover:text-red-600 p-1 shrink-0 cursor-pointer"
                    title="Xóa sản phẩm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Cảnh báo tồn kho ngay dưới sản phẩm */}
                {itemWarnings[item.id] && (
                  <div className="mt-2 flex items-center gap-1.5 text-[11px] text-red-600 bg-red-50 border border-red-200 rounded px-2.5 py-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{itemWarnings[item.id]}</span>
                  </div>
                )}
              </div>
            ))}

            <div className="pt-4 flex items-center justify-between text-xs">
              <Link
                href="/laptop"
                className="inline-flex items-center gap-1 text-gray-600 hover:text-red-600 font-medium"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Tiếp tục tìm kiếm máy khác</span>
              </Link>
            </div>
          </div>

          {/* Cart Summary (4 cols) */}
          <div className="col-span-12 lg:col-span-4">
            <div className="bg-white border border-gray-200 rounded-md p-4 sticky top-20">
              <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider pb-2 border-b border-gray-100 mb-3">
                Tổng giá trị đơn hàng
              </h2>

              {/* Ô nhập mã khuyến mãi (giao diện phẳng, viền border-gray-200) */}
              <form onSubmit={handleApplyPromo} className="mb-3 pb-3 border-b border-gray-100">
                <label className="block text-[11px] font-semibold text-gray-700 mb-1.5 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-red-600" />
                  <span>Mã khuyến mãi</span>
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      if (promoError) setPromoError(null);
                    }}
                    placeholder="Nhập mã khuyến mãi..."
                    className="flex-1 min-w-0 h-9 px-2.5 text-xs bg-white border border-gray-200 rounded focus:outline-none focus:border-red-600"
                  />
                  <button
                    type="submit"
                    disabled={promoLoading}
                    className="h-9 px-3 bg-gray-900 hover:bg-black disabled:opacity-50 text-white text-xs font-semibold rounded shrink-0 transition-colors cursor-pointer"
                  >
                    {promoLoading ? "Đang kiểm..." : "Áp dụng"}
                  </button>
                </div>

                {promoError && (
                  <p className="mt-1.5 text-[11px] text-red-600 flex items-start gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                    <span>{promoError}</span>
                  </p>
                )}

                {appliedPromo && (
                  <div className="mt-2 flex items-center justify-between gap-2 text-[11px] bg-green-50 text-green-700 border border-green-200 rounded px-2.5 py-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate font-semibold">
                        {appliedPromo.name} (-{appliedPromo.discountPercent}%)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleRemovePromo}
                      className="text-green-700 hover:text-red-600 p-0.5 shrink-0 cursor-pointer"
                      title="Gỡ mã khuyến mãi"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </form>

              <div className="space-y-2 text-xs border-b border-gray-100 pb-3 mb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính:</span>
                  <span className="font-semibold text-gray-900">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Giảm giá khuyến mãi:</span>
                  <span className="font-semibold text-green-600">
                    -{formatPrice(discountAmount)}
                  </span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="font-semibold text-green-600">Miễn phí</span>
                </div>
              </div>

              <div className="flex justify-between text-sm font-bold text-gray-900 mb-5">
                <span>Tổng tiền:</span>
                <span className="text-base text-red-600 font-black">
                  {formatPrice(finalAmount)}
                </span>
              </div>

              <Link
                href={
                  appliedPromo
                    ? `/thanh-toan?promo=${encodeURIComponent(appliedPromo.code)}`
                    : "/thanh-toan"
                }
                className="w-full h-11 bg-red-600 hover:bg-red-700 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <p className="text-[11px] text-gray-400 text-center mt-3">
                Đã bao gồm VAT và gói bảo hành tiêu chuẩn Laptop88
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white border border-gray-200 rounded-md p-12 text-center max-w-md mx-auto">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 text-gray-400">
            <ShoppingCart className="w-8 h-8" />
          </div>
          <h2 className="text-sm font-bold text-gray-900 mb-1">
            Giỏ hàng của bạn đang trống
          </h2>
          <p className="text-xs text-gray-500 mb-5">
            Hãy khám phá các mẫu laptop mới và phụ kiện hot nhất tại Laptop88 nhé!
          </p>
          <Link
            href="/laptop"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-semibold text-xs rounded-md"
          >
            <span>Mua sắm ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}

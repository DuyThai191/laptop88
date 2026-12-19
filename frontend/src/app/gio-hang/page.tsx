"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Trash2,
  ArrowRight,
  ShoppingCart,
  ChevronLeft,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { blockNonDigitKeys, digitsOnly } from "@/lib/validation";

interface CartItem {
  id: number; // colorId (maMau) — khóa định danh duy nhất của mỗi dòng trong ChiTietGH
  productId: number;
  colorId?: number;
  colorName?: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  discountPercent?: number;
  promotionName?: string;
  quantity: number;
  stock: number;
  imageUrl?: string;
}

const mapCartItem = (i: any, defaultStock = 99): CartItem => ({
  id: Number(i.colorId || i.productId),
  productId: Number(i.productId),
  colorId: i.colorId != null ? Number(i.colorId) : undefined,
  colorName: typeof i.colorName === "string" ? i.colorName : undefined,
  name: i.productName,
  slug: i.productSlug || `product-${i.productId}`,
  price: Number(i.unitPrice || 0),
  originalPrice:
    typeof i.originalPrice === "number" || typeof i.originalPrice === "string"
      ? Number(i.originalPrice)
      : undefined,
  discountPercent:
    typeof i.discountPercent === "number" ? i.discountPercent : undefined,
  promotionName: typeof i.promotionName === "string" ? i.promotionName : undefined,
  quantity: Number(i.quantity || 1),
  stock: typeof i.stock === "number" ? i.stock : defaultStock,
  imageUrl: i.imageUrl || "/images/products/dell-15.svg",
});

interface StockValidationIssue {
  productId: number;
  colorId?: number;
  productName: string;
  requestedQuantity: number;
  availableStock: number;
  reason: string;
  message: string;
}

export default function CartPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [qtyInputs, setQtyInputs] = useState<Record<number, string>>({});
  const [itemWarnings, setItemWarnings] = useState<Record<number, string>>({});
  const [authChecked, setAuthChecked] = useState(false);
  const pendingUpdatesRef = useRef<Record<number, Promise<void>>>({});

  // Kiểm tra tồn kho khi bấm "Tiến hành đặt hàng"
  const [checkoutValidating, setCheckoutValidating] = useState(false);
  const [checkoutGeneralError, setCheckoutGeneralError] = useState<string | null>(null);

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
          mapped = data.data.items.map((i: any) => mapCartItem(i, 99));
        }
        setItems(mapped);
        syncQtyInputs(mapped);
        setAuthChecked(true);
      })
      .catch(() => {
        setItems([]);
        setAuthChecked(true);
      });
  }, []);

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

    // Không kiểm tra tồn kho khi đang chỉnh số lượng; chỉ xóa cảnh báo cũ nếu có
    setItemWarning(id, null);
    setCheckoutGeneralError(null);
    setQtyInputs((prev) => ({ ...prev, [id]: String(normalizedQty) }));

    if (normalizedQty === current.quantity) {
      return;
    }

    const prevItems = items;
    const nextItems = items.map((item) =>
      item.id === id ? { ...item, quantity: normalizedQty } : item
    );
    setItems(nextItems);

    const requestPromise = (async () => {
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
              "Không thể cập nhật số lượng. Vui lòng thử lại."
          );
          return;
        }

        // Đồng bộ lại giỏ hàng từ server nếu backend trả về
        if (Array.isArray(data?.data?.items)) {
          const updatedFromServer: CartItem[] = data.data.items.map((i: any) => mapCartItem(i, 99));
          setItems(updatedFromServer);
          syncQtyInputs(updatedFromServer);
        }

        window.dispatchEvent(new Event("cart-updated"));
      } catch {
        setItems(prevItems);
        setQtyInputs((prev) => ({ ...prev, [id]: String(current.quantity) }));
        setItemWarning(id, "Không thể cập nhật số lượng. Vui lòng thử lại.");
      } finally {
        delete pendingUpdatesRef.current[id];
      }
    })();

    pendingUpdatesRef.current[id] = requestPromise;
    await requestPromise;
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
    // Cho phép tạm trống khi người dùng đang xóa để gõ lại; không kiểm tra tồn kho lúc đang gõ
    const cleaned = digitsOnly(rawValue);
    setQtyInputs((prev) => ({ ...prev, [id]: cleaned }));
    setCheckoutGeneralError(null);

    const n = parseInt(cleaned, 10);
    if (cleaned !== "" && n === 0) {
      setItemWarning(id, "Số lượng phải lớn hơn hoặc bằng 1.");
    } else {
      setItemWarning(id, null);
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
    setCheckoutGeneralError(null);

    try {
      await fetch(`/api/cart/items/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch {
      // ignore
    }
  };

  const handleProceedToCheckout = async () => {
    if (items.length === 0 || checkoutValidating) return;

    // 1. Kiểm tra định dạng số lượng đang hiển thị trên các ô input (chặn trống hoặc <= 0)
    const invalidInputWarnings: Record<number, string> = {};
    const targetQuantities: Record<number, number> = {};
    for (const item of items) {
      const raw = (qtyInputs[item.id] ?? String(item.quantity)).trim();
      const parsed = parseInt(raw, 10);
      if (!raw || !Number.isFinite(parsed) || parsed < 1) {
        invalidInputWarnings[item.id] = "Số lượng phải lớn hơn hoặc bằng 1.";
      } else {
        targetQuantities[item.id] = parsed;
      }
    }
    if (Object.keys(invalidInputWarnings).length > 0) {
      setItemWarnings((prev) => ({ ...prev, ...invalidInputWarnings }));
      return;
    }

    setCheckoutValidating(true);
    setCheckoutGeneralError(null);

    try {
      // 2. Chờ các yêu cầu PUT đang chạy dở (từ onBlur) hoàn tất trước khi kiểm tra tồn kho
      const inflight = Object.values(pendingUpdatesRef.current);
      if (inflight.length > 0) {
        await Promise.all(inflight);
      }

      // 3. Đồng bộ lại những ô input có số lượng chưa gửi lên server
      for (const item of items) {
        const desiredQty = targetQuantities[item.id];
        if (desiredQty !== undefined && desiredQty !== item.quantity) {
          const syncRes = await fetch(`/api/cart/items/${item.id}`, {
            method: "PUT",
            headers: getAuthHeaders(true),
            credentials: "include",
            body: JSON.stringify({ quantity: desiredQty }),
          });
          if (syncRes.status === 401 || syncRes.status === 403) {
            localStorage.removeItem("access_token");
            localStorage.removeItem("user");
            window.location.replace("/dang-nhap?redirect=/gio-hang");
            return;
          }
        }
      }

      // 4. Lấy dữ liệu giỏ hàng mới nhất (kèm tồn kho mới nhất) từ server và kiểm tra tồn kho
      const [cartRes, res] = await Promise.all([
        fetch("/api/cart", {
          headers: getAuthHeaders(),
          credentials: "include",
        }),
        fetch("/api/cart/validate-stock", {
          method: "POST",
          headers: getAuthHeaders(true),
          credentials: "include",
        }),
      ]);

      if (cartRes.status === 401 || cartRes.status === 403 || res.status === 401 || res.status === 403) {
        localStorage.removeItem("access_token");
        localStorage.removeItem("user");
        window.location.replace("/dang-nhap?redirect=/gio-hang");
        return;
      }

      const cartData = cartRes.ok ? await cartRes.json().catch(() => null) : null;
      let latestItems = items;
      if (cartData?.success && Array.isArray(cartData?.data?.items)) {
        latestItems = cartData.data.items.map((i: any) => mapCartItem(i, 0));
        setItems(latestItems);
        syncQtyInputs(latestItems);
      }

      const data = await res.json().catch(() => null);
      const issues: StockValidationIssue[] = Array.isArray(data?.data) ? data.data : [];

      // Xây dựng thông báo lỗi dưới từng dòng sản phẩm không đủ hàng hoặc hết hàng
      const nextWarnings: Record<number, string> = {};
      const stockMap: Record<number, number> = {};
      issues.forEach((issue) => {
        const issueKey = issue.colorId ?? issue.productId;
        if (typeof issue.availableStock === "number") {
          stockMap[issueKey] = issue.availableStock;
        }
        if (issue.reason === "OUT_OF_STOCK" || issue.availableStock <= 0) {
          nextWarnings[issueKey] = "Sản phẩm đã hết hàng, vui lòng xóa khỏi giỏ";
        } else if (issue.reason === "INSUFFICIENT_STOCK") {
          nextWarnings[issueKey] = `Chỉ còn ${issue.availableStock} sản phẩm trong kho`;
        } else {
          nextWarnings[issueKey] = issue.message;
        }
      });

      // Kiểm tra bổ sung từ dữ liệu /api/cart mới nhất để đảm bảo không lọt trường hợp nào
      latestItems.forEach((item) => {
        if (nextWarnings[item.id]) return;
        if (item.stock <= 0) {
          nextWarnings[item.id] = "Sản phẩm đã hết hàng, vui lòng xóa khỏi giỏ";
        } else if (item.quantity > item.stock) {
          nextWarnings[item.id] = `Chỉ còn ${item.stock} sản phẩm trong kho`;
        }
      });

      if (res.ok && data?.success && Object.keys(nextWarnings).length === 0) {
        setItemWarnings({});
        setCheckoutGeneralError(null);
        router.push("/thanh-toan");
        return;
      }

      if (Object.keys(nextWarnings).length > 0) {
        setItemWarnings(nextWarnings);
        if (Object.keys(stockMap).length > 0) {
          setItems((prev) =>
            prev.map((item) =>
              stockMap[item.id] !== undefined
                ? { ...item, stock: stockMap[item.id] }
                : item
            )
          );
        }
        setCheckoutGeneralError(null);
      } else {
        setCheckoutGeneralError(
          data?.error?.message ||
            data?.message ||
            "Không thể kiểm tra tồn kho. Vui lòng thử lại."
        );
      }
    } catch {
      setCheckoutGeneralError("Không thể kết nối máy chủ để kiểm tra tồn kho. Vui lòng thử lại.");
    } finally {
      setCheckoutValidating(false);
    }
  };

  const getDisplayQuantity = (item: CartItem) => {
    const raw = qtyInputs[item.id];
    if (raw !== undefined) {
      const parsed = parseInt(raw, 10);
      if (Number.isFinite(parsed) && parsed >= 1) {
        return parsed;
      }
    }
    return item.quantity;
  };

  const totalAmount = items.reduce((sum, item) => sum + item.price * getDisplayQuantity(item), 0);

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
          ({items.reduce((acc, i) => acc + getDisplayQuantity(i), 0)} sản phẩm)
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
                    {item.colorName && (
                      <div className="mt-0.5">
                        <span className="inline-block text-[10px] font-semibold px-1.5 py-0.5 rounded bg-gray-100 text-gray-700 border border-gray-200">
                          Màu sắc: {item.colorName}
                        </span>
                      </div>
                    )}
                    <div className="flex items-center flex-wrap gap-1.5 mt-1">
                      <span className="text-xs font-black text-red-600">
                        {formatPrice(item.price)}
                      </span>
                      {item.originalPrice !== undefined && item.originalPrice > item.price && (
                        <>
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatPrice(item.originalPrice)}
                          </span>
                          {item.discountPercent !== undefined && item.discountPercent > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-50 text-red-600 border border-red-200">
                              {item.promotionName ? `${item.promotionName} ` : ""}-{item.discountPercent}%
                            </span>
                          )}
                        </>
                      )}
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
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      name={`qty-${item.id}`}
                      onKeyDown={(e) => {
                        blockNonDigitKeys(e);
                        if (e.key === "Enter") {
                          e.preventDefault();
                          e.currentTarget.blur();
                        }
                      }}
                      value={qtyInputs[item.id] ?? String(item.quantity)}
                      onChange={(e) => handleQtyInputChange(item.id, e.target.value)}
                      onBlur={() => handleQtyInputCommit(item.id)}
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

                {/* Cảnh báo tồn kho ngay dưới sản phẩm (chỉ hiện sau khi bấm Tiến hành đặt hàng) */}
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

              <div className="space-y-2 text-xs border-b border-gray-100 pb-3 mb-3">
                <div className="flex justify-between text-gray-600">
                  <span>Tạm tính:</span>
                  <span className="font-semibold text-gray-900">{formatPrice(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Phí vận chuyển:</span>
                  <span className="font-semibold text-green-600">Miễn phí</span>
                </div>
              </div>

              <div className="flex justify-between text-sm font-bold text-gray-900 mb-5">
                <span>Tổng tiền:</span>
                <span className="text-base text-red-600 font-black">
                  {formatPrice(totalAmount)}
                </span>
              </div>

              {checkoutGeneralError && (
                <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                  <div className="flex items-start gap-1.5 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{checkoutGeneralError}</span>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={handleProceedToCheckout}
                disabled={items.length === 0 || checkoutValidating}
                className="w-full h-11 bg-red-600 hover:bg-red-700 disabled:opacity-60 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                {checkoutValidating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang kiểm tra tồn kho...</span>
                  </>
                ) : (
                  <>
                    <span>Tiến hành đặt hàng</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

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

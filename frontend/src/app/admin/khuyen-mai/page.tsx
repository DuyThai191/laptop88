"use client";

import { useState, useEffect } from "react";
import {
  Tag,
  Calendar,
  Plus,
  CheckCircle2,
  Clock,
  XCircle,
  Trash2,
  X,
  AlertCircle,
  RefreshCw,
  Eye,
} from "lucide-react";
import { Product } from "@/types";
import { formatPrice } from "@/lib/utils";
import {
  FieldErrors,
  FIELD_ERROR_CLASS,
  borderClass,
  blockNonDigitKeys,
  clearFieldError,
  compactErrors,
  focusFirstError,
  validateDateRange,
  validateInteger,
  validateRequiredText,
} from "@/lib/validation";

interface PromotionProductItem {
  id: number;
  name: string;
  brand?: string;
  price: number;
  discountedPrice?: number;
}

interface PromotionItem {
  id: number;
  name: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "UPCOMING" | "EXPIRED";
  productsCount: number;
  productIds?: number[];
  products?: PromotionProductItem[];
}

const formatLocalDateTimeInput = (date: Date, hours: number, minutes: number) => {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(hours)}:${pad(minutes)}`;
};

const getDefaultPromoDates = () => {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
  return {
    start: formatLocalDateTimeInput(now, 0, 0),
    end: formatLocalDateTimeInput(end, 23, 59),
  };
};

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<PromotionItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [viewingPromo, setViewingPromo] = useState<PromotionItem | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Form State (tự động lấy giờ máy: hôm nay 00:00 -> 7 ngày sau 23:59)
  const [name, setName] = useState("");
  const [discountPercent, setDiscountPercent] = useState<string>("10");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [startDate, setStartDate] = useState(() => getDefaultPromoDates().start);
  const [endDate, setEndDate] = useState(() => getDefaultPromoDates().end);
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    fetchPromotions();
    fetchProducts();
  }, []);

  const fetchPromotions = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/promotions", {
        headers: getAuthHeaders(),
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data) {
          setPromotions(data.data);
        }
      }
    } catch {
      // Keep fallback
    } finally {
      setLoading(false);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/admin/products?size=100", {
        headers: getAuthHeaders(),
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data?.items) {
          setProducts(data.data.items);
        }
      }
    } catch {
      // ignore
    }
  };

  const resetCreateForm = () => {
    const defaults = getDefaultPromoDates();
    setName("");
    setDiscountPercent("10");
    setErrors({});
    setStartDate(defaults.start);
    setEndDate(defaults.end);
    setSelectedProductIds([]);
    setFormError("");
  };

  const handleOpenCreateModal = () => {
    resetCreateForm();
    setIsModalOpen(true);
  };

  const toggleProductSelect = (id: number) => {
    setSelectedProductIds((prev) =>
      prev.includes(id) ? prev.filter((pId) => pId !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = compactErrors({
      name: validateRequiredText(name, "Tên chương trình khuyến mãi", 150),
      discountPercent: validateInteger(discountPercent, "Phần trăm giảm giá", { min: 1, max: 90 })
        ? "Phần trăm giảm giá phải từ 1 đến 90"
        : "",
      startDate: startDate ? "" : "Vui lòng chọn ngày bắt đầu.",
      endDate: !endDate
        ? "Vui lòng chọn ngày kết thúc."
        : startDate
        ? validateDateRange(startDate, endDate)
        : "",
    });
    setErrors(errs);
    if (Object.keys(errs).length > 0) {
      setFormError("");
      focusFirstError(errs, ["name", "discountPercent", "startDate", "endDate"]);
      return;
    }

    setIsSubmitting(true);
    setFormError("");

    // Định dạng yyyy-MM-ddTHH:mm:ss chuẩn cho Spring Boot LocalDateTime không bị lệch múi giờ
    const formatDateTime = (val: string) => {
      if (!val) return "";
      return val.length === 16 ? `${val}:00` : val;
    };

    const payload = {
      name: name.trim(),
      discountPercent: Number(discountPercent.trim()),
      startDate: formatDateTime(startDate),
      endDate: formatDateTime(endDate),
      productIds: selectedProductIds,
    };

    try {
      const res = await fetch("/api/admin/promotions", {
        method: "POST",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const resData = await res.json();

      if (res.ok && resData?.success) {
        setIsModalOpen(false);
        resetCreateForm();
        alert("Tạo chiến dịch khuyến mãi thành công!");
        await fetchPromotions();
      } else {
        const errMsg =
          resData?.message ||
          resData?.error?.message ||
          "Không thể tạo chiến dịch khuyến mãi";
        setFormError(errMsg);
        alert(errMsg);
      }
    } catch {
      const err = "Lỗi kết nối tới máy chủ Spring Boot (cổng 8080). Vui lòng kiểm tra backend!";
      setFormError(err);
      alert(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bạn có chắc chắn muốn xóa chiến dịch khuyến mãi này?")) return;

    try {
      const res = await fetch(`/api/admin/promotions/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (res.ok) {
        setPromotions((prev) => prev.filter((p) => p.id !== id));
      } else {
        alert("Không thể xóa chiến dịch khuyến mãi.");
      }
    } catch {
      alert("Lỗi kết nối khi gửi yêu cầu xóa.");
    }
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("vi-VN");
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Quản lý chương trình khuyến mãi
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Cấu hình các chiến dịch giảm giá tự động theo phần trăm cho laptop trong CSDL
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchPromotions}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors"
            title="Tải lại CSDL"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
            <span>Tải lại</span>
          </button>

          <button
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold cursor-pointer shadow-xs transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Tạo khuyến mãi mới</span>
          </button>
        </div>
      </div>

      {/* Promotions Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Tên chương trình</th>
                <th className="py-3 px-4">Mức giảm</th>
                <th className="py-3 px-4">Sản phẩm áp dụng</th>
                <th className="py-3 px-4">Thời gian áp dụng</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {promotions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-500">
                    Chưa có chương trình khuyến mãi nào
                  </td>
                </tr>
              ) : (
                promotions.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50/80 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Tag className="w-4 h-4 text-red-600 shrink-0" />
                        <span className="font-bold text-gray-900">{item.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded text-xs font-black bg-red-50 text-red-600 border border-red-200">
                        -{item.discountPercent}%
                      </span>
                    </td>
                    <td className="py-3 px-4 font-semibold text-gray-800">
                      <button
                        type="button"
                        onClick={() => setViewingPromo(item)}
                        className="inline-flex items-center gap-1 text-gray-800 hover:text-red-600 hover:underline underline-offset-2 cursor-pointer transition-colors"
                        title="Xem danh sách sản phẩm áp dụng"
                      >
                        <span>{item.productsCount} sản phẩm</span>
                      </button>
                    </td>
                    <td className="py-3 px-4 text-gray-600">
                      <div className="flex items-center gap-1 text-[11px]">
                        <Calendar className="w-3.5 h-3.5 text-gray-400" />
                        <span>
                          {formatDate(item.startDate)} — {formatDate(item.endDate)}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      {item.status === "ACTIVE" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                          <CheckCircle2 className="w-3 h-3" />
                          Đang diễn ra
                        </span>
                      )}
                      {item.status === "UPCOMING" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                          <Clock className="w-3 h-3" />
                          Sắp diễn ra
                        </span>
                      )}
                      {item.status === "EXPIRED" && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-600 border border-gray-200">
                          <XCircle className="w-3 h-3" />
                          Đã kết thúc
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => setViewingPromo(item)}
                          className="p-1.5 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded transition-colors cursor-pointer"
                          title="Xem sản phẩm áp dụng"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors cursor-pointer"
                          title="Xóa khuyến mãi"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Promotion */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-md max-w-lg w-full border border-gray-200 shadow-xl overflow-hidden animate-in fade-in">
            <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
              <h3 className="text-sm font-bold text-gray-900">
                Tạo chiến dịch khuyến mãi mới
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1 rounded cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form noValidate onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
              {formError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-xs px-3 py-2 rounded-md flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Tên chiến dịch khuyến mãi <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  id="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    clearFieldError(setErrors, "name");
                  }}
                  placeholder="Ví dụ: Tuần lễ Lenovo LOQ - Giảm sốc sinh viên"
                  className={`w-full h-8 px-3 border rounded focus:outline-none focus:border-red-600 ${borderClass(!!errors.name, "border-gray-300")}`}
                />
                {errors.name && <p className={FIELD_ERROR_CLASS}>{errors.name}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Mức giảm giá (%) <span className="text-red-600">*</span>
                </label>
                <input
                  type="number"
                  name="discountPercent"
                  id="discountPercent"
                  step="1"
                  value={discountPercent}
                  onKeyDown={blockNonDigitKeys}
                  onChange={(e) => {
                    setDiscountPercent(e.target.value);
                    clearFieldError(setErrors, "discountPercent");
                  }}
                  className={`w-full h-8 px-3 border rounded focus:outline-none focus:border-red-600 font-bold text-red-600 ${borderClass(!!errors.discountPercent, "border-gray-300")}`}
                />
                {errors.discountPercent && <p className={FIELD_ERROR_CLASS}>{errors.discountPercent}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Ngày bắt đầu <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="startDate"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => {
                      setStartDate(e.target.value);
                      clearFieldError(setErrors, "startDate");
                      clearFieldError(setErrors, "endDate");
                    }}
                    className={`w-full h-8 px-2 border rounded focus:outline-none focus:border-red-600 ${borderClass(!!errors.startDate, "border-gray-300")}`}
                  />
                  {errors.startDate && <p className={FIELD_ERROR_CLASS}>{errors.startDate}</p>}
                </div>

                <div>
                  <label className="block font-semibold text-gray-700 mb-1">
                    Ngày kết thúc <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="datetime-local"
                    name="endDate"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => {
                      setEndDate(e.target.value);
                      clearFieldError(setErrors, "endDate");
                    }}
                    className={`w-full h-8 px-2 border rounded focus:outline-none focus:border-red-600 ${borderClass(!!errors.endDate, "border-gray-300")}`}
                  />
                  {errors.endDate && <p className={FIELD_ERROR_CLASS}>{errors.endDate}</p>}
                </div>
              </div>

              {/* Select products */}
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Chọn sản phẩm áp dụng ({selectedProductIds.length} máy đã chọn)
                </label>
                <div className="border border-gray-200 rounded max-h-40 overflow-y-auto p-2 space-y-1.5 bg-gray-50/50">
                  {products.length === 0 ? (
                    <div className="text-gray-400 text-center py-2">
                      Không có sản phẩm nào để chọn
                    </div>
                  ) : (
                    products.map((p) => {
                      const isChecked = selectedProductIds.includes(p.id);
                      return (
                        <label
                          key={p.id}
                          className="flex items-center gap-2 p-1 rounded hover:bg-white cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleProductSelect(p.id)}
                            className="rounded text-red-600"
                          />
                          <span className="font-medium text-gray-800 truncate">
                            {p.name}
                          </span>
                          <span className="text-gray-400 text-[10px] ml-auto">
                            {p.brand}
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Submit Actions */}
              <div className="pt-3 border-t border-gray-200 flex items-center justify-between gap-2">
                <div className="text-xs text-red-600 font-semibold truncate">
                  {formError && (
                    <span className="flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      {formError}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded text-xs font-semibold hover:bg-gray-50 cursor-pointer"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white rounded text-xs font-semibold cursor-pointer"
                  >
                    {isSubmitting ? "Đang lưu..." : "Lưu chiến dịch"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal: View Applied Products */}
      {viewingPromo && (() => {
        const appliedProducts: PromotionProductItem[] =
          Array.isArray(viewingPromo.products) && viewingPromo.products.length > 0
            ? viewingPromo.products
            : (viewingPromo.productIds || [])
                .map((pid) => products.find((p) => p.id === pid))
                .filter((p): p is Product => Boolean(p))
                .map((p) => ({
                  id: p.id,
                  name: p.name,
                  brand: p.brand,
                  price: p.price,
                  discountedPrice: Math.round((p.price * (100 - viewingPromo.discountPercent)) / 100),
                }));

        return (
          <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
            <div className="bg-white rounded-md max-w-2xl w-full border border-gray-200 overflow-hidden">
              <div className="px-5 py-3.5 border-b border-gray-200 flex items-center justify-between bg-gray-50">
                <div className="min-w-0 pr-3">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-gray-900 truncate">
                      {viewingPromo.name}
                    </h3>
                    <span className="shrink-0 px-2 py-0.5 rounded text-[11px] font-black bg-red-50 text-red-600 border border-red-200">
                      -{viewingPromo.discountPercent}%
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {formatDate(viewingPromo.startDate)} — {formatDate(viewingPromo.endDate)} · {appliedProducts.length} sản phẩm áp dụng
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingPromo(null)}
                  className="text-gray-400 hover:text-gray-600 p-1 rounded cursor-pointer shrink-0"
                  aria-label="Đóng"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="max-h-[65vh] overflow-y-auto">
                {appliedProducts.length === 0 ? (
                  <div className="py-10 px-5 text-center text-xs text-gray-500">
                    Chiến dịch này chưa áp dụng cho sản phẩm nào.
                  </div>
                ) : (
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200 sticky top-0">
                      <tr>
                        <th className="py-2.5 px-4">Sản phẩm</th>
                        <th className="py-2.5 px-4 text-right whitespace-nowrap">Giá niêm yết</th>
                        <th className="py-2.5 px-4 text-right whitespace-nowrap">Giá sau giảm</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {appliedProducts.map((prod) => {
                        const basePrice = Number(prod.price || 0);
                        const discounted =
                          prod.discountedPrice !== undefined && prod.discountedPrice !== null
                            ? Number(prod.discountedPrice)
                            : Math.round((basePrice * (100 - viewingPromo.discountPercent)) / 100);
                        return (
                          <tr key={prod.id} className="hover:bg-gray-50/70">
                            <td className="py-2.5 px-4">
                              <div className="font-semibold text-gray-900">{prod.name}</div>
                              {prod.brand && (
                                <div className="text-[11px] text-gray-400 mt-0.5">{prod.brand}</div>
                              )}
                            </td>
                            <td className="py-2.5 px-4 text-right text-gray-500 line-through whitespace-nowrap">
                              {formatPrice(basePrice)}
                            </td>
                            <td className="py-2.5 px-4 text-right font-bold text-red-600 whitespace-nowrap">
                              {formatPrice(discounted)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="px-5 py-3 border-t border-gray-200 bg-gray-50 flex justify-end">
                <button
                  type="button"
                  onClick={() => setViewingPromo(null)}
                  className="px-4 py-1.5 border border-gray-300 bg-white hover:bg-gray-100 text-gray-700 rounded text-xs font-semibold cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

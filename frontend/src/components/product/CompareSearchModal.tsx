"use client";

import { useState, useEffect } from "react";
import { Search, X, Loader2, AlertCircle } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import { CompareSuggestion } from "@/types";

interface CompareSearchModalProps {
  open: boolean;
  baseProductId: number;
  baseProductGroupLabel?: string;
  excludeIds?: number[];
  title?: string;
  onSelect: (suggestion: CompareSuggestion) => void;
  onClose: () => void;
}

export default function CompareSearchModal({
  open,
  baseProductId,
  baseProductGroupLabel,
  excludeIds = [],
  title = "Chọn sản phẩm để so sánh",
  onSelect,
  onClose,
}: CompareSearchModalProps) {
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [suggestions, setSuggestions] = useState<CompareSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!open) {
      setKeyword("");
      setDebouncedKeyword("");
      setErrorMsg(null);
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedKeyword(keyword.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [keyword, open]);

  useEffect(() => {
    if (!open || !baseProductId) return;

    const controller = new AbortController();
    setLoading(true);
    setErrorMsg(null);

    const params = new URLSearchParams({
      baseProductId: String(baseProductId),
      limit: "8",
    });
    if (debouncedKeyword) {
      params.set("q", debouncedKeyword);
    }

    fetch(`/api/products/compare/suggestions?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success) {
          throw new Error(
            json?.error?.message ||
              "Không thể tải danh sách gợi ý lúc này. Vui lòng thử lại sau."
          );
        }
        const list: CompareSuggestion[] = Array.isArray(json.data) ? json.data : [];
        const filtered = list.filter((item) => !excludeIds.includes(item.id));
        setSuggestions(filtered);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setSuggestions([]);
        setErrorMsg("Không thể tải danh sách gợi ý lúc này. Vui lòng thử lại sau.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [open, baseProductId, debouncedKeyword, excludeIds.join(",")]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white rounded-md border border-gray-200 w-full max-w-lg overflow-hidden shadow-lg">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900">{title}</h3>
            <p className="text-[11px] text-gray-500 mt-0.5">
              Chỉ hiển thị sản phẩm đang bán cùng nhóm{" "}
              <span className="font-semibold text-gray-700">
                {baseProductGroupLabel || "sản phẩm"}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
            aria-label="Đóng cửa sổ tìm kiếm"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <form noValidate onSubmit={(e) => e.preventDefault()} className="relative">
            <input
              type="text"
              name="keyword"
              maxLength={100}
              autoFocus
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Nhập tên sản phẩm muốn so sánh..."
              className="w-full h-10 pl-9 pr-3.5 text-xs bg-white border border-gray-200 rounded-md focus:outline-none focus:border-red-600"
            />
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
          </form>
        </div>

        {/* Suggestions List */}
        <div className="p-2 max-h-80 overflow-y-auto divide-y divide-gray-100">
          {loading ? (
            <div className="p-8 flex items-center justify-center gap-2 text-xs text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin text-red-600" />
              <span>Đang tìm sản phẩm phù hợp...</span>
            </div>
          ) : errorMsg ? (
            <div className="p-6 text-center text-xs text-red-600 flex flex-col items-center gap-1.5">
              <AlertCircle className="w-5 h-5" />
              <span>{errorMsg}</span>
            </div>
          ) : suggestions.length > 0 ? (
            suggestions.map((prod) => (
              <button
                key={prod.id}
                type="button"
                onClick={() => onSelect(prod)}
                className="w-full text-left p-2.5 flex items-center justify-between hover:bg-gray-50 rounded-md cursor-pointer transition-colors group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 bg-gray-50 border border-gray-200 rounded flex items-center justify-center shrink-0 p-1">
                    {prod.imageUrl ? (
                      <img
                        src={prod.imageUrl}
                        alt={prod.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <span className="text-[9px] text-gray-400">Ảnh</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-xs text-gray-900 group-hover:text-red-600 truncate">
                      {prod.name}
                    </div>
                    {prod.brand && (
                      <div className="text-[11px] text-gray-500 truncate">{prod.brand}</div>
                    )}
                  </div>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <div className="text-xs font-bold text-red-600">{formatPrice(prod.price)}</div>
                  {prod.originalPrice > prod.price && (
                    <div className="text-[10px] text-gray-400 line-through">
                      {formatPrice(prod.originalPrice)}
                    </div>
                  )}
                </div>
              </button>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-gray-500">
              Không tìm thấy sản phẩm phù hợp
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-gray-50 border-t border-gray-200 text-right">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900 border border-gray-200 bg-white rounded cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}

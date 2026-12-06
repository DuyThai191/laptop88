"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronRight,
  ArrowRight,
  Plus,
  Trash2,
  Check,
  Scale,
  X,
  AlertCircle,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { formatPrice } from "@/lib/utils";
import { CompareProductDetail, CompareSuggestion, ProductCompareResponse } from "@/types";
import CompareSearchModal from "@/components/product/CompareSearchModal";

function truncatePlainText(raw: string | null | undefined, maxLen = 200): string {
  if (!raw) return "";
  const plain = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (plain.length <= maxLen) return plain;
  return plain.slice(0, maxLen).trimEnd() + "...";
}

function CompareTable() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const {
    compareItems,
    isHydrated,
    addToCompare,
    replaceSecondCompare,
    removeFromCompare,
    clearCompare,
  } = useCompare();

  const [compareData, setCompareData] = useState<ProductCompareResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [searchMode, setSearchMode] = useState<"add" | "replace" | null>(null);

  // Xác định danh sách ID cần so sánh: ưu tiên query ?ids=..., nếu không có thì lấy từ compareItems
  const idsParam = searchParams.get("ids");
  const targetIds = useMemo(() => {
    if (idsParam !== null) {
      return idsParam
        .split(",")
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isInteger(n) && n > 0);
    }
    return compareItems.map((i) => i.id);
  }, [idsParam, compareItems]);

  const targetIdsKey = targetIds.join(",");

  useEffect(() => {
    if (!isHydrated) return;

    // Chưa đủ 2 sản phẩm: không gọi API, không báo lỗi, hiển thị hướng dẫn chọn thêm
    if (targetIds.length < 2) {
      setCompareData(null);
      setErrorMsg(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setErrorMsg(null);

    fetch(`/api/products/compare?ids=${encodeURIComponent(targetIdsKey)}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.success || !json?.data) {
          const serverMsg = json?.error?.message;
          if (res.status === 400 || res.status === 404 || res.status === 422) {
            setErrorMsg(
              serverMsg || "Không thể so sánh các sản phẩm đã chọn. Vui lòng kiểm tra lại."
            );
          } else {
            setErrorMsg("Không thể tải dữ liệu so sánh lúc này. Vui lòng thử lại sau.");
          }
          setCompareData(null);
          return;
        }
        setCompareData(json.data as ProductCompareResponse);
      })
      .catch((err) => {
        if (err?.name === "AbortError") return;
        setCompareData(null);
        setErrorMsg("Không thể tải dữ liệu so sánh lúc này. Vui lòng thử lại sau.");
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [isHydrated, targetIdsKey, targetIds.length]);

  const handleRemoveProduct = (id: number) => {
    removeFromCompare(id);
    const remaining = targetIds.filter((itemId) => itemId !== id);
    if (remaining.length === 1) {
      router.replace(`/so-sanh?ids=${remaining[0]}`);
    } else {
      router.replace("/so-sanh");
    }
  };

  const handleClearAll = () => {
    clearCompare();
    setCompareData(null);
    setErrorMsg(null);
    router.replace("/so-sanh");
  };

  const handleSelectSuggestion = (suggestion: CompareSuggestion) => {
    const slotItem = {
      id: suggestion.id,
      name: suggestion.name,
      slug: suggestion.slug,
      imageUrl: suggestion.imageUrl || undefined,
      price: suggestion.price,
      originalPrice: suggestion.originalPrice,
      brand: suggestion.brand,
      categoryId: suggestion.categoryId,
      categoryName: suggestion.categoryName,
      compareGroup: suggestion.compareGroup,
      compareGroupLabel: suggestion.compareGroupLabel,
    };

    const baseId =
      compareData?.products?.[0]?.id ?? compareItems[0]?.id ?? targetIds[0];

    if (searchMode === "replace") {
      const res = replaceSecondCompare(slotItem);
      if (res.success && baseId) {
        setSearchMode(null);
        router.replace(`/so-sanh?ids=${baseId},${suggestion.id}`);
      }
    } else {
      const res = addToCompare(slotItem);
      if (res.success && baseId) {
        setSearchMode(null);
        router.replace(`/so-sanh?ids=${baseId},${suggestion.id}`);
      }
    }
  };

  if (!isHydrated) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-xs text-gray-500">
        Đang chuẩn bị trang so sánh...
      </div>
    );
  }

  // Trường hợp chưa đủ 2 sản phẩm: hiển thị hướng dẫn chọn thêm (không hiện bảng rỗng, không báo lỗi)
  if (targetIds.length < 2) {
    const singleItem = compareItems[0];
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="bg-white border border-gray-200 rounded-md p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
            <Scale className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-bold text-gray-900 mb-2">So sánh sản phẩm</h1>
          <p className="text-xs text-gray-500 max-w-md mx-auto mb-6">
            {singleItem
              ? "Bạn mới chọn 1 sản phẩm. Hãy chọn thêm 1 sản phẩm cùng loại để xem bảng so sánh chi tiết."
              : "Chọn 2 sản phẩm cùng loại để đối chiếu giá bán, tình trạng hàng và thông số kỹ thuật."}
          </p>

          {singleItem ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl mx-auto mb-6 text-left">
              {/* Ô 1 */}
              <div className="bg-gray-50 border border-gray-200 rounded-md p-3 flex items-center gap-3 relative">
                <button
                  type="button"
                  onClick={() => handleRemoveProduct(singleItem.id)}
                  className="absolute top-2 right-2 text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                  title="Xóa sản phẩm"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="w-16 h-16 bg-white border border-gray-200 rounded flex items-center justify-center p-1 shrink-0">
                  {singleItem.imageUrl ? (
                    <img
                      src={singleItem.imageUrl}
                      alt={singleItem.name}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400">Ảnh</span>
                  )}
                </div>
                <div className="min-w-0 pr-5">
                  <div className="text-xs font-bold text-gray-900 line-clamp-2">
                    {singleItem.name}
                  </div>
                  <div className="text-xs font-black text-red-600 mt-1">
                    {formatPrice(singleItem.price)}
                  </div>
                </div>
              </div>

              {/* Ô 2 */}
              <button
                type="button"
                onClick={() => setSearchMode("add")}
                className="min-h-[88px] border-2 border-dashed border-gray-300 hover:border-red-600 rounded-md flex flex-col items-center justify-center text-gray-500 hover:text-red-600 hover:bg-red-50/20 transition-colors cursor-pointer"
              >
                <Plus className="w-5 h-5 mb-1" />
                <span className="text-xs font-semibold">Thêm sản phẩm</span>
              </button>
            </div>
          ) : null}

          <div className="flex items-center justify-center gap-3">
            <Link
              href="/laptop"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold transition-colors"
            >
              <span>Khám phá danh sách sản phẩm</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            {singleItem && (
              <button
                type="button"
                onClick={handleClearAll}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 text-gray-400" />
                <span>Xóa so sánh</span>
              </button>
            )}
          </div>
        </div>

        {singleItem && (
          <CompareSearchModal
            open={searchMode !== null}
            baseProductId={singleItem.id}
            baseProductGroupLabel={singleItem.compareGroupLabel || singleItem.categoryName}
            excludeIds={[singleItem.id]}
            title="Chọn sản phẩm thứ 2 để so sánh"
            onSelect={handleSelectSuggestion}
            onClose={() => setSearchMode(null)}
          />
        )}
      </div>
    );
  }

  // Trạng thái đang tải dữ liệu mới từ DB
  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="inline-flex items-center gap-2 text-xs text-gray-600 bg-white border border-gray-200 rounded-md px-5 py-3">
          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
          <span>Đang tải dữ liệu so sánh mới nhất...</span>
        </div>
      </div>
    );
  }

  // R2 / R3 / Lỗi khác từ API
  if (errorMsg || !compareData || compareData.products.length < 2) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="bg-white border border-red-200 rounded-md p-6 text-center">
          <AlertCircle className="w-10 h-10 text-red-600 mx-auto mb-3" />
          <h1 className="text-base font-bold text-gray-900 mb-1.5">
            Không thể hiển thị bảng so sánh
          </h1>
          <p className="text-xs text-red-600 mb-5">
            {errorMsg || "Không thể tải dữ liệu so sánh lúc này. Vui lòng thử lại sau."}
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Xóa so sánh & chọn lại</span>
            </button>
            <Link
              href="/laptop"
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-gray-200 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold"
            >
              <span>Về danh sách sản phẩm</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const products = compareData.products;
  const specRows = compareData.specRows || [];
  const hasBrand = products.some((p) => p.brand && p.brand.trim().length > 0);
  const pageTitle = compareData.compareGroupLabel
    ? `So sánh ${compareData.compareGroupLabel}`
    : "So sánh sản phẩm";

  const renderStatusBadge = (p: CompareProductDetail) => {
    if (p.status !== "ACTIVE") {
      return (
        <span className="font-semibold text-gray-700 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded text-[11px] inline-block">
          Ngừng bán
        </span>
      );
    }
    if (p.stock > 0) {
      return (
        <span className="font-semibold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1">
          <Check className="w-3 h-3" />
          <span>Đang bán · Còn {p.stock}</span>
        </span>
      );
    }
    return (
      <span className="font-semibold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-[11px] inline-block">
        Hết hàng
      </span>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="font-semibold text-gray-800">So sánh sản phẩm</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-200 gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-600" />
            <span>{pageTitle}</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Đối chiếu thông tin, giá bán và thông số kỹ thuật giữa 2 sản phẩm
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchMode("replace")}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:border-red-600 hover:text-red-600 bg-white text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Đổi sản phẩm 2</span>
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 hover:bg-gray-50 bg-white text-gray-700 rounded-md text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-gray-400" />
            <span>Xóa so sánh</span>
          </button>
        </div>
      </div>

      {/* Comparison Table (2 sản phẩm) */}
      <div className="bg-white border border-gray-200 rounded-md overflow-x-auto">
        <table className="w-full text-xs text-left border-collapse table-fixed">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-gray-700">
              <th className="p-3.5 font-bold w-48 sm:w-56 border-r border-gray-200">
                Thông tin / Thông số
              </th>
              {products.map((p) => (
                <th
                  key={p.id}
                  className="p-3.5 font-bold border-r border-gray-200 last:border-r-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate">{p.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(p.id)}
                      className="text-gray-400 hover:text-red-600 p-1 cursor-pointer shrink-0"
                      title="Xóa sản phẩm này khỏi so sánh"
                      aria-label={`Xóa ${p.name}`}
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-200">
            {/* 1. Hình ảnh */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Hình ảnh
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  {p.status === "ACTIVE" ? (
                    <Link
                      href={`/laptop/${p.slug}`}
                      className="block w-full aspect-[4/3] max-w-[200px] mx-auto bg-gray-50 border border-gray-200 rounded p-2 hover:border-red-400 transition-colors"
                    >
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-[11px]">
                          Chưa có ảnh
                        </div>
                      )}
                    </Link>
                  ) : (
                    <div className="w-full aspect-[4/3] max-w-[200px] mx-auto bg-gray-50 border border-gray-200 rounded p-2 opacity-60">
                      {p.imageUrl ? (
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-[11px]">
                          Chưa có ảnh
                        </div>
                      )}
                    </div>
                  )}
                </td>
              ))}
            </tr>

            {/* 2. Tên sản phẩm */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Tên sản phẩm
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  {p.status === "ACTIVE" ? (
                    <Link
                      href={`/laptop/${p.slug}`}
                      className="font-bold text-sm text-gray-900 hover:text-red-600 leading-snug"
                    >
                      {p.name}
                    </Link>
                  ) : (
                    <span className="font-bold text-sm text-gray-500 leading-snug">{p.name}</span>
                  )}
                </td>
              ))}
            </tr>

            {/* 3. Thương hiệu (ẩn nếu cả hai trống) */}
            {hasBrand && (
              <tr>
                <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                  Thương hiệu
                </td>
                {products.map((p) => (
                  <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                    {p.brand ? (
                      <span className="font-semibold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-[11px]">
                        {p.brand}
                      </span>
                    ) : (
                      <span className="text-gray-400">—</span>
                    )}
                  </td>
                ))}
              </tr>
            )}

            {/* 4. Giá gốc */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá gốc
              </td>
              {products.map((p) => (
                <td
                  key={p.id}
                  className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-500 line-through"
                >
                  {p.originalPrice > 0 ? formatPrice(p.originalPrice) : "—"}
                </td>
              ))}
            </tr>

            {/* 5. Giá bán */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá bán
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-base font-black text-red-600">
                      {formatPrice(p.price)}
                    </span>
                    {p.promotionDiscount && p.promotionDiscount > 0 ? (
                      <span className="text-[10px] font-bold bg-red-50 text-red-600 border border-red-200 px-1.5 py-0.5 rounded">
                        -{p.promotionDiscount}%
                      </span>
                    ) : null}
                  </div>
                </td>
              ))}
            </tr>

            {/* 6. Trạng thái & số lượng còn */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Trạng thái
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  {renderStatusBadge(p)}
                </td>
              ))}
            </tr>

            {/* 7. Giới thiệu sản phẩm (văn bản thuần ~200 ký tự) */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200 align-top">
                Giới thiệu sản phẩm
              </td>
              {products.map((p) => {
                const summary = truncatePlainText(p.description, 200);
                return (
                  <td
                    key={p.id}
                    className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-700 leading-relaxed align-top"
                  >
                    {summary || <span className="text-gray-400">—</span>}
                  </td>
                );
              })}
            </tr>

            {/* 8 - N: Thông số kỹ thuật động theo nhóm (ẩn hàng trống cả hai) */}
            {specRows.map((row) => (
              <tr key={row.name}>
                <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                  {row.name}
                </td>
                {products.map((p, idx) => {
                  const val = row.values?.[idx];
                  return (
                    <td
                      key={p.id}
                      className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800 leading-relaxed"
                    >
                      {val ? val : <span className="text-gray-400">—</span>}
                    </td>
                  );
                })}
              </tr>
            ))}

            {/* Thao tác */}
            <tr className="bg-gray-50/80">
              <td className="p-3.5 font-bold text-gray-900 border-r border-gray-200">
                Thao tác
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  {p.status !== "ACTIVE" ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center w-full max-w-[200px] py-2 bg-gray-200 text-gray-500 rounded-md font-bold text-xs cursor-not-allowed"
                    >
                      Ngừng bán
                    </button>
                  ) : p.stock <= 0 ? (
                    <button
                      type="button"
                      disabled
                      className="inline-flex items-center justify-center w-full max-w-[200px] py-2 bg-gray-200 text-gray-500 rounded-md font-bold text-xs cursor-not-allowed"
                    >
                      Tạm hết hàng
                    </button>
                  ) : (
                    <Link
                      href={`/laptop/${p.slug}`}
                      className="inline-flex items-center justify-center w-full max-w-[200px] py-2 bg-red-600 hover:bg-red-700 text-white rounded-md font-bold text-xs transition-colors"
                    >
                      Xem chi tiết & Mua
                    </Link>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Modal đổi sản phẩm 2 */}
      <CompareSearchModal
        open={searchMode !== null}
        baseProductId={products[0].id}
        baseProductGroupLabel={compareData.compareGroupLabel}
        excludeIds={products.map((p) => p.id)}
        title="Đổi sản phẩm so sánh ở ô 2"
        onSelect={handleSelectSuggestion}
        onClose={() => setSearchMode(null)}
      />
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-xs text-gray-500">
          Đang chuẩn bị bảng so sánh...
        </div>
      }
    >
      <CompareTable />
    </Suspense>
  );
}

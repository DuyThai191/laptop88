"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";
import { ArrowRight, Plus, Check } from "lucide-react";
import { useCompare } from "@/lib/compare-context";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { isInCompare, addToCompare } = useCompare();
  const isCompared = isInCompare(product.id);

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCompare(product);
  };

  // Helper trích xuất thông số thực tế từ CSDL
  const specs = product.specs || {};
  const specEntries = Object.entries(specs).filter(
    ([_, v]) => v && String(v).trim().length > 0
  );

  // Kiểm tra xem sản phẩm có phải laptop không
  const hasLaptopSpecs = specEntries.some(([k]) => {
    const lk = k.toLowerCase();
    return lk.includes("cpu") || lk.includes("vi xử lý") || lk.includes("ram") || lk.includes("card đồ họa");
  });

  // Tìm thông số theo từ khóa không có fallback bịa đặt
  const findRealSpec = (keywords: string[]) => {
    for (const [k, v] of specEntries) {
      const lk = k.toLowerCase().trim();
      if (keywords.some((kw) => lk === kw || lk.includes(kw))) {
        return { label: k, value: String(v) };
      }
    }
    return null;
  };

  let displaySpecs: { label: string; value: string }[] = [];

  if (hasLaptopSpecs) {
    // Nếu là laptop và có specs laptop thật:
    const cpuSpec = findRealSpec(["cpu", "vi xử lý", "chip"]);
    const ramSpec = findRealSpec(["ram", "bộ nhớ"]);
    const diskSpec = findRealSpec(["ssd", "ổ cứng", "lưu trữ"]);
    const gpuSpec = findRealSpec(["card", "gpu", "đồ họa"]);
    const screenSpec = findRealSpec(["màn hình", "screen", "display"]);

    if (cpuSpec) displaySpecs.push({ label: "CPU", value: cpuSpec.value });
    if (ramSpec) displaySpecs.push({ label: "RAM", value: ramSpec.value });
    if (diskSpec) displaySpecs.push({ label: "Ổ cứng", value: diskSpec.value });
    if (gpuSpec) displaySpecs.push({ label: "Card", value: gpuSpec.value });
    if (screenSpec) displaySpecs.push({ label: "M.Hình", value: screenSpec.value });

    // Nếu không đủ 5, lấy thêm các thông số có thật khác trong CSDL
    if (displaySpecs.length < 3) {
      for (const [k, v] of specEntries) {
        if (!displaySpecs.some((s) => s.label === k) && displaySpecs.length < 5) {
          displaySpecs.push({ label: k, value: String(v) });
        }
      }
    }
  } else {
    // Nếu là Phụ kiện (chuột, bàn phím, tai nghe...) hoặc không phải laptop:
    // Hiển thị trực tiếp các thông số thực tế có trong CSDL (Kiểu kết nối, DPI, Trọng lượng, Số nút bấm...)
    displaySpecs = specEntries.slice(0, 5).map(([k, v]) => ({
      label: k,
      value: String(v),
    }));
  }

  const discountPercent =
    product.promotionDiscount ||
    (product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : null);

  const finalPrice = product.promotionalPrice || product.price;

  return (
    <div className="bg-white border border-gray-200 hover:border-red-400 rounded-lg p-3 flex flex-col justify-between group transition-all duration-150 shadow-2xs hover:shadow-md h-full">
      <div>
        {/* Top Tag: Thương hiệu */}
        <div className="flex items-center justify-between mb-1.5 text-[11px]">
          <span className="font-bold text-gray-700 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
            <span>{product.brand || "Chính hãng"}</span>
          </span>
          {product.categoryName && (
            <span className="text-[10px] text-gray-400 font-medium truncate max-w-[95px]">
              {product.categoryName}
            </span>
          )}
        </div>

        {/* Product Image */}
        <Link
          href={`/laptop/${product.slug}`}
          className="block w-full aspect-[4/3] bg-gray-50/60 rounded-md mb-2.5 relative overflow-hidden flex items-center justify-center group-hover:bg-white transition-colors"
        >
          {discountPercent && (
            <div className="absolute top-1 left-1 z-10 bg-red-600 text-white text-[10px] font-black px-1.5 py-0.5 rounded shadow-xs">
              -{discountPercent}%
            </div>
          )}
          {typeof product.stock === "number" && product.stock <= 0 && (
            <div className="absolute top-1 right-1 z-10 bg-gray-800/85 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              Tạm hết hàng
            </div>
          )}
          {product.images && product.images.length > 0 && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          ) : (
            <div className="text-[11px] text-gray-400 font-medium">Ảnh sản phẩm</div>
          )}
        </Link>

        {/* Tên sản phẩm */}
        <h3 className="text-xs font-bold text-gray-900 group-hover:text-red-600 line-clamp-2 min-h-[34px] leading-snug mb-2">
          <Link href={`/laptop/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* Huy hiệu sale */}
        <div className="mb-2">
          <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-red-600 border border-red-200">
            🔥 {product.promotionName ? product.promotionName : "GIÁ CỰC TỐT"}
          </span>
        </div>

        {/* Khối thông số kỹ thuật thực tế từ CSDL (Font sans rõ nét, dễ đọc chuẩn Laptop88) */}
        {displaySpecs.length > 0 ? (
          <div className="bg-slate-50/90 border border-slate-100 rounded-md p-2.5 text-[11px] space-y-1.5 mb-3 font-sans">
            {displaySpecs.map((spec, sIdx) => (
              <div key={sIdx} className="flex items-center justify-between gap-1.5 leading-tight">
                <span className="text-gray-500 font-medium w-14 shrink-0 truncate">{spec.label}</span>
                <span className="text-gray-900 font-semibold truncate text-right" title={spec.value}>
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-slate-50/60 border border-slate-100 rounded-md p-2.5 text-[11px] text-gray-400 mb-3 italic text-center">
            {product.categoryName || "Sản phẩm chính hãng"}
          </div>
        )}
      </div>

      {/* Pricing & Bottom Actions */}
      <div className="pt-2 border-t border-gray-100">
        <div className="mb-2.5">
          {product.originalPrice > finalPrice && (
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mb-0.5">
              <span className="line-through">{formatPrice(product.originalPrice)}</span>
              {discountPercent && (
                <span className="text-[10px] font-bold text-red-600 bg-red-50 px-1 rounded">
                  -{discountPercent}%
                </span>
              )}
            </div>
          )}
          <div className="text-base font-black text-[#d97706] group-hover:text-red-600 transition-colors">
            {formatPrice(finalPrice)}
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-gray-100/80 text-[11px]">
          <Link
            href={`/laptop/${product.slug}`}
            className="font-semibold text-gray-700 hover:text-red-600 inline-flex items-center gap-1"
          >
            <span>Chi tiết</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={handleToggleCompare}
            className={`font-medium inline-flex items-center gap-0.5 cursor-pointer px-1.5 py-0.5 rounded transition-colors ${
              isCompared
                ? "bg-red-50 text-red-600 font-bold border border-red-200"
                : "text-gray-400 hover:text-red-600"
            }`}
            title={isCompared ? "Đã có trong khung so sánh" : "Thêm vào khung so sánh"}
          >
            {isCompared ? <Check className="w-3 h-3 text-red-600" /> : <Plus className="w-3 h-3" />}
            <span>{isCompared ? "Đã chọn so sánh" : "So sánh"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

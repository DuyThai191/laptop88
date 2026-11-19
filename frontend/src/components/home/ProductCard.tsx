"use client";

import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const specs = product.specs || {};
  const specEntries = Object.entries(specs).filter(
    ([, v]) => v && String(v).trim().length > 0
  );

  const findRealSpecValue = (keywords: string[]): string | null => {
    for (const [k, v] of specEntries) {
      const lk = k.toLowerCase().trim();
      if (keywords.some((kw) => lk === kw || lk.includes(kw))) {
        return String(v).trim();
      }
    }
    return null;
  };

  // Trích xuất tối đa 3 chip thông số gọn: ưu tiên CPU · RAM · SSD cho laptop
  const specChips: string[] = [];
  const cpuVal = findRealSpecValue(["cpu", "vi xử lý", "chip"]);
  const ramVal = findRealSpecValue(["ram", "bộ nhớ"]);
  const ssdVal = findRealSpecValue(["storage", "ssd", "ổ cứng", "lưu trữ"]);

  if (cpuVal) specChips.push(cpuVal);
  if (ramVal) specChips.push(ramVal);
  if (ssdVal) specChips.push(ssdVal);

  // Nếu không phải laptop (phụ kiện/linh kiện) hoặc chưa đủ 3 chip, lấy thêm thông số có thật từ CSDL
  if (specChips.length < 3) {
    for (const [, v] of specEntries) {
      const val = String(v).trim();
      if (!specChips.includes(val)) {
        specChips.push(val);
      }
      if (specChips.length >= 3) break;
    }
  }

  const finalPrice = product.promotionalPrice || product.price;
  const hasDiscount = product.originalPrice > finalPrice;
  const discountPercent =
    product.promotionDiscount ||
    (hasDiscount
      ? Math.round(((product.originalPrice - finalPrice) / product.originalPrice) * 100)
      : null);

  return (
    <Link
      href={`/laptop/${product.slug}`}
      className="bg-white border border-gray-200 hover:border-red-400 rounded-lg p-3 flex flex-col justify-between group transition-all duration-150 shadow-2xs hover:shadow-md h-full"
    >
      <div>
        {/* Khung ảnh tỉ lệ 4:3 + duy nhất 1 huy hiệu % giảm giá */}
        <div className="w-full aspect-[4/3] bg-gray-50/70 rounded-md mb-2.5 relative overflow-hidden flex items-center justify-center group-hover:bg-white transition-colors">
          {discountPercent && discountPercent > 0 && (
            <span className="absolute top-1.5 left-1.5 z-10 bg-[#ce181e] text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              -{discountPercent}%
            </span>
          )}
          {product.promotionName && (
            <span className="absolute bottom-1.5 left-1.5 z-10 max-w-[calc(100%-12px)] truncate bg-amber-400 text-gray-950 text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
              {product.promotionName}
            </span>
          )}
          {product.images && product.images.length > 0 && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-contain p-2.5 group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          ) : (
            <span className="text-[11px] text-gray-400 font-medium">Ảnh sản phẩm</span>
          )}
        </div>

        {/* Tên sản phẩm tối đa 2 dòng, chiều cao cố định */}
        <h3 className="text-[13px] font-bold text-gray-900 group-hover:text-[#ce181e] line-clamp-2 min-h-[36px] leading-snug mb-2 transition-colors">
          {product.name}
        </h3>

        {/* Thông số dạng chip gọn (tối đa 3 chip), chiều cao cố định */}
        <div className="flex flex-wrap content-start gap-1 min-h-[46px] mb-2.5">
          {specChips.slice(0, 3).map((chip, idx) => (
            <span
              key={idx}
              title={chip}
              className="inline-block max-w-full truncate px-2 py-0.5 rounded bg-gray-100 text-[10px] font-medium text-gray-700 leading-tight"
            >
              {chip}
            </span>
          ))}
        </div>
      </div>

      {/* Khu vực giá bán cố định chiều cao */}
      <div className="pt-2 border-t border-gray-100">
        <div className="min-h-[16px] text-[11px] text-gray-400 leading-none mb-1">
          {hasDiscount ? (
            <span className="line-through">{formatPrice(product.originalPrice)}</span>
          ) : (
            <span>&nbsp;</span>
          )}
        </div>
        <div className="text-base font-extrabold text-[#ce181e] leading-tight">
          {formatPrice(finalPrice)}
        </div>
      </div>
    </Link>
  );
}

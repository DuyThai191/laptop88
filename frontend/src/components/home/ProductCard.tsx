import Link from "next/link";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";
import { ArrowRight, Plus, Check } from "lucide-react";
import { useCompare } from "@/lib/compare-context";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { compareItems, addToCompare, removeFromCompare } = useCompare();
  const isCompared = compareItems.some((item) => item.id === product.id);

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCompared) {
      removeFromCompare(product.id);
    } else {
      const res = addToCompare(product);
      if (!res.success) {
        alert(res.message);
      }
    }
  };
  return (
    <div className="bg-white border border-gray-200 rounded-md p-3.5 flex flex-col justify-between hover:border-red-400 group h-full">
      <div>
        {/* Product Image Box */}
        <Link
          href={`/laptop/${product.slug}`}
          className="block w-full aspect-[4/3] bg-gray-50 border border-gray-100 rounded-md mb-3 relative overflow-hidden flex items-center justify-center text-gray-400 hover:opacity-95"
        >
          {product.images && product.images.length > 0 && product.images[0] ? (
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-full h-full object-contain p-2 group-hover:scale-105 transition-transform duration-200"
              loading="lazy"
            />
          ) : (
            <div className="flex flex-col items-center justify-center p-4 text-center">
              <svg
                className="w-12 h-12 text-gray-300 stroke-1"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <rect width="20" height="14" x="2" y="3" rx="2" />
                <line x1="8" x2="16" y1="21" y2="21" />
                <line x1="12" x2="12" y1="17" y2="21" />
              </svg>
              <span className="text-[11px] font-medium text-gray-500 mt-1">
                Ảnh sản phẩm
              </span>
            </div>
          )}
        </Link>

        {/* Title */}
        <h3 className="text-xs font-bold text-gray-900 group-hover:text-red-600 line-clamp-2 min-h-[32px] mb-2">
          <Link href={`/laptop/${product.slug}`}>{product.name}</Link>
        </h3>

        {/* 3 Lines of Specs (Consistent with wireframe) */}
        <div className="text-[11px] text-gray-600 bg-gray-50/80 p-2 rounded border border-gray-100 space-y-1 mb-3">
          <div className="truncate font-medium text-gray-700">
            {product.specs.cpu || "CPU: Đang cập nhật"}
          </div>
          <div className="truncate">
            {product.specs.ram || "RAM 8GB - SSD 512GB"}
          </div>
          <div className="truncate text-gray-500">
            {product.specs.gpu || product.specs.screen || "15.6 inch Full HD"}
          </div>
        </div>
      </div>

      {/* Pricing & Actions */}
      <div>
        <div className="mb-3">
          {product.originalPrice > product.price && (
            <div className="text-[11px] text-gray-400 line-through">
              {formatPrice(product.originalPrice)}
            </div>
          )}
          <div className="text-sm font-black text-red-600">
            {formatPrice(product.price)}
          </div>
        </div>

        {/* Bottom Actions: "Xem chi tiết →" and "+ So sánh" */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100 text-xs">
          <Link
            href={`/laptop/${product.slug}`}
            className="font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
          >
            <span>Xem chi tiết</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
          <button
            type="button"
            onClick={handleToggleCompare}
            className={`text-[11px] font-medium inline-flex items-center gap-0.5 cursor-pointer transition-colors px-1.5 py-0.5 rounded ${
              isCompared
                ? "bg-red-50 text-red-600 font-bold border border-red-200"
                : "text-gray-500 hover:text-red-600"
            }`}
            title={isCompared ? "Bỏ khỏi danh sách so sánh" : "Thêm vào danh sách so sánh"}
          >
            {isCompared ? <Check className="w-3 h-3 text-red-600" /> : <Plus className="w-3 h-3" />}
            <span>{isCompared ? "Đã so sánh" : "So sánh"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

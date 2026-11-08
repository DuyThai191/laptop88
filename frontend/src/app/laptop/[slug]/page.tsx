import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, ShieldCheck, RefreshCw, Truck, Check } from "lucide-react";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import { formatPrice } from "@/lib/utils";
import AddToCartActions from "@/components/product/AddToCartActions";

const ALL_PRODUCTS = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

export function generateStaticParams() {
  return ALL_PRODUCTS.map((p) => ({
    slug: p.slug,
  }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = ALL_PRODUCTS.find((p) => p.slug === slug);

  if (!product) {
    notFound();
  }

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">Trang chủ</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <Link href="/laptop" className="hover:text-red-600">Laptop</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="font-semibold text-gray-800 truncate">{product.name}</span>
      </nav>

      {/* Main Product Info (2 columns) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white border border-gray-200 rounded-md p-5 mb-6">
        {/* Col 1: Images (5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-3">
          <div className="w-full aspect-[4/3] bg-gray-50 border border-gray-100 rounded-md flex items-center justify-center text-gray-400 relative overflow-hidden">
            {product.images && product.images.length > 0 && product.images[0] ? (
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-full h-full object-contain p-4"
              />
            ) : (
              <div className="flex flex-col items-center justify-center">
                <svg className="w-16 h-16 text-gray-300 stroke-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <rect width="20" height="14" x="2" y="3" rx="2" />
                  <line x1="8" x2="16" y1="21" y2="21" />
                  <line x1="12" x2="12" y1="17" y2="21" />
                </svg>
                <span className="text-xs font-medium text-gray-500 mt-2">
                  Ảnh sản phẩm chính thức
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`aspect-square bg-gray-50 border rounded flex items-center justify-center overflow-hidden p-1 ${
                  i === 1 ? "border-red-500" : "border-gray-200"
                }`}
              >
                {product.images && product.images[0] ? (
                  <img
                    src={product.images[0]}
                    alt={`${product.name} thumbnail ${i}`}
                    className="w-full h-full object-contain opacity-80 hover:opacity-100"
                  />
                ) : (
                  <span className="text-[10px] text-gray-400">Góc {i}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Col 2: Info & Purchasing (7 cols) */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold px-2 py-0.5 bg-gray-100 text-gray-700 rounded">
                {product.brand}
              </span>
              <span className="text-[11px] font-bold px-2 py-0.5 bg-green-50 text-green-700 rounded border border-green-200 flex items-center gap-1">
                <Check className="w-3 h-3" />
                Còn hàng ({product.stock} máy)
              </span>
            </div>

            <h1 className="text-xl font-bold text-gray-900 tracking-tight mb-3">
              {product.name}
            </h1>

            {/* Price Box */}
            <div className="bg-red-50/50 border border-red-100 rounded-md p-3.5 mb-4 flex items-baseline gap-3">
              <span className="text-2xl font-black text-red-600">
                {formatPrice(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-gray-400 line-through">
                    {formatPrice(product.originalPrice)}
                  </span>
                  <span className="text-xs font-bold text-red-600 bg-red-100 px-1.5 py-0.5 rounded">
                    -{discountPercent}%
                  </span>
                </>
              )}
            </div>

            {/* Quick Specs List */}
            <div className="border border-gray-200 rounded-md p-3 text-xs space-y-1.5 mb-5 bg-gray-50/50">
              <div className="font-bold text-gray-800 mb-1">Cấu hình tiêu chuẩn:</div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-500">Bộ vi xử lý (CPU):</span>
                <span className="font-semibold text-gray-800">{product.specs.cpu || "Intel Core"}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-gray-100">
                <span className="text-gray-500">Bộ nhớ (RAM & Ổ cứng):</span>
                <span className="font-semibold text-gray-800">{product.specs.ram || "RAM 8GB / SSD 512GB"}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Màn hình & Đồ họa:</span>
                <span className="font-semibold text-gray-800">{product.specs.screen || product.specs.gpu || "15.6 inch FHD"}</span>
              </div>
            </div>

            {/* Interactive Add To Cart / Buy Now actions */}
            <AddToCartActions productId={product.id} />
          </div>

          {/* Retail Commitments */}
          <div className="grid grid-cols-3 gap-2 border-t border-gray-200 pt-4 text-[11px] text-gray-600">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-red-600 shrink-0" />
              <span>Bảo hành 12 tháng chính hãng</span>
            </div>
            <div className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4 text-red-600 shrink-0" />
              <span>Đổi mới trong 15 ngày lỗi NSX</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-red-600 shrink-0" />
              <span>Giao hàng toàn quốc</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

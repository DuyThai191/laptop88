import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ChevronRight,
  ShieldCheck,
  RefreshCw,
  Truck,
  Check,
  Cpu,
  Layers,
  HardDrive,
  Monitor,
  Gamepad2,
  FileText,
  SlidersHorizontal,
} from "lucide-react";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import { formatPrice } from "@/lib/utils";
import AddToCartActions from "@/components/product/AddToCartActions";
import { Product } from "@/types";

const ALL_PRODUCTS = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

export function generateStaticParams() {
  return ALL_PRODUCTS.map((p) => ({
    slug: p.slug,
  }));
}

export const dynamicParams = true;

async function getProduct(slug: string): Promise<Product | null> {
  // 1. Thử gọi backend API lấy sản phẩm mới nhất từ CSDL
  try {
    const res = await fetch(`http://localhost:8080/api/products/${slug}`, {
      cache: "no-store",
    });
    if (res.ok) {
      const json = await res.json();
      if (json?.success && json?.data) {
        const d = json.data;
        const mapped: Product = {
          id: d.id,
          name: d.name,
          slug: d.slug,
          originalPrice: Number(d.originalPrice),
          price: Number(d.price),
          stock: Number(d.stock),
          description: d.description || "",
          brand: d.brand,
          categoryId: d.categoryId,
          categoryName: d.categoryName,
          status: d.status,
          images: d.images && d.images.length > 0 ? d.images : ["/images/products/dell-15.svg"],
          specs: d.specs || {},
          tags: d.tags || [],
        };
        return mapped;
      }
    }
  } catch {
    // Backend offline hoặc chưa có kết nối -> fallback
  }

  // 2. Fallback sang mock data
  const fallback = ALL_PRODUCTS.find((p) => p.slug === slug);
  return fallback || null;
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProduct(slug);

  if (!product) {
    notFound();
  }

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  const specsList = [
    { label: "Vi xử lý (CPU)", value: product.specs.cpu, icon: Cpu },
    { label: "Bộ nhớ trong (RAM)", value: product.specs.ram, icon: Layers },
    { label: "Ổ cứng (Storage)", value: product.specs.storage, icon: HardDrive },
    { label: "Màn hình", value: product.specs.screen, icon: Monitor },
    { label: "Card đồ họa (GPU)", value: product.specs.gpu, icon: Gamepad2 },
    ...Object.entries(product.specs)
      .filter(([k]) => !["cpu", "ram", "storage", "screen", "gpu"].includes(k.toLowerCase()))
      .map(([k, v]) => ({ label: k, value: v, icon: SlidersHorizontal })),
  ].filter((s) => Boolean(s.value));

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">Trang chủ</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <Link href="/laptop" className="hover:text-red-600">Laptop</Link>
        {product.brand && (
          <>
            <ChevronRight className="w-3 h-3 text-gray-400" />
            <Link href={`/laptop?brand=${product.brand}`} className="hover:text-red-600">
              {product.brand}
            </Link>
          </>
        )}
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
            {[1, 2, 3, 4].map((i) => {
              const currentImg = product.images?.[i - 1] || product.images?.[0];
              return (
                <div
                  key={i}
                  className={`aspect-square bg-gray-50 border rounded flex items-center justify-center overflow-hidden p-1 ${
                    i === 1 ? "border-red-500" : "border-gray-200"
                  }`}
                >
                  {currentImg ? (
                    <img
                      src={currentImg}
                      alt={`${product.name} góc ${i}`}
                      className="w-full h-full object-contain opacity-80 hover:opacity-100 transition-opacity"
                    />
                  ) : (
                    <span className="text-[10px] text-gray-400">Góc {i}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Col 2: Info & Purchasing (7 cols) */}
        <div className="md:col-span-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold px-2 py-0.5 bg-gray-100 text-gray-700 rounded">
                {product.brand}
              </span>
              {product.categoryName && (
                <span className="text-[11px] font-medium px-2 py-0.5 bg-gray-50 text-gray-600 rounded border border-gray-200">
                  {product.categoryName}
                </span>
              )}
              {product.stock > 0 ? (
                <span className="text-[11px] font-bold px-2 py-0.5 bg-green-50 text-green-700 rounded border border-green-200 flex items-center gap-1">
                  <Check className="w-3 h-3" />
                  Còn hàng ({product.stock} máy)
                </span>
              ) : (
                <span className="text-[11px] font-bold px-2 py-0.5 bg-red-50 text-red-600 rounded border border-red-200">
                  Tạm hết hàng
                </span>
              )}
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
                <span className="font-semibold text-gray-800">
                  {product.specs.ram || "8GB"} {product.specs.storage ? `/ ${product.specs.storage}` : ""}
                </span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-gray-500">Màn hình & Đồ họa:</span>
                <span className="font-semibold text-gray-800">
                  {product.specs.screen || "15.6 inch"} {product.specs.gpu ? `• ${product.specs.gpu}` : ""}
                </span>
              </div>
            </div>

            {/* Interactive Add To Cart / Buy Now / So sánh actions */}
            <AddToCartActions productId={product.id} product={product} />
          </div>

          {/* Retail Commitments */}
          <div className="grid grid-cols-3 gap-2 border-t border-gray-200 pt-4 text-[11px] text-gray-600 mt-5">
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

      {/* Description & Detailed Specs Sections (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Product Description (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-md p-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-4">
            <FileText className="w-4 h-4 text-red-600" />
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              Đặc điểm nổi bật & Đánh giá chi tiết
            </h2>
          </div>

          <div className="text-xs text-gray-700 leading-relaxed space-y-3">
            {product.description ? (
              <p className="whitespace-pre-line">{product.description}</p>
            ) : (
              <>
                <p>
                  <strong>{product.name}</strong> là dòng máy tính xách tay tiêu biểu của thương hiệu{" "}
                  <strong>{product.brand}</strong>, đáp ứng trọn vẹn nhu cầu học tập, làm việc văn phòng đa nhiệm và giải trí hàng ngày.
                </p>
                <p>
                  Sở hữu vi xử lý <strong>{product.specs.cpu || "thế hệ mới"}</strong> kết hợp cùng bộ nhớ RAM{" "}
                  <strong>{product.specs.ram || "tốc độ cao"}</strong> và ổ cứng SSD siêu tốc, máy mang lại khả năng khởi động Windows nhanh chóng, mở ứng dụng mượt mà không độ trễ.
                </p>
                <p>
                  Màn hình <strong>{product.specs.screen || "sắc nét"}</strong> với tấm nền chống chói IPS giúp bảo vệ thị lực trong suốt thời gian dài học tập và làm việc.
                </p>
              </>
            )}

            <div className="bg-red-50/60 border border-red-200 rounded-md p-3.5 mt-4 text-[11px] text-gray-700">
              <div className="font-bold text-red-700 mb-1">🎁 Quà tặng & Khuyến mại kèm theo:</div>
              <ul className="list-disc pl-4 space-y-1 text-gray-600">
                <li>Tặng Balo Laptop thời trang chống sốc cao cấp.</li>
                <li>Tặng Chuột không dây chính hãng + Lót chuột Laptop88.</li>
                <li>Miễn phí cài đặt phần mềm và vệ sinh laptop trọn đời máy.</li>
                <li>Giảm 10% khi nâng cấp thêm RAM hoặc mua thêm phụ kiện.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Detailed Specs Table (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-md p-5">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-4">
            <SlidersHorizontal className="w-4 h-4 text-red-600" />
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              Thông số kỹ thuật chi tiết
            </h2>
          </div>

          <div className="border border-gray-200 rounded-md overflow-hidden text-xs">
            <table className="w-full">
              <tbody className="divide-y divide-gray-200">
                <tr className="bg-gray-50/60">
                  <td className="py-2.5 px-3 font-medium text-gray-500 w-2/5">Thương hiệu</td>
                  <td className="py-2.5 px-3 font-bold text-gray-900">{product.brand}</td>
                </tr>
                {product.categoryName && (
                  <tr>
                    <td className="py-2.5 px-3 font-medium text-gray-500">Phân khúc</td>
                    <td className="py-2.5 px-3 text-gray-800 font-semibold">{product.categoryName}</td>
                  </tr>
                )}
                {specsList.map((spec, index) => {
                  const Icon = spec.icon;
                  return (
                    <tr key={index} className={index % 2 === 0 ? "bg-white" : "bg-gray-50/40"}>
                      <td className="py-2.5 px-3 font-medium text-gray-500 flex items-center gap-1.5">
                        <Icon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span>{spec.label}</span>
                      </td>
                      <td className="py-2.5 px-3 text-gray-800 font-semibold">{spec.value}</td>
                    </tr>
                  );
                })}
                <tr className="bg-gray-50/60">
                  <td className="py-2.5 px-3 font-medium text-gray-500">Tình trạng máy</td>
                  <td className="py-2.5 px-3 text-green-700 font-bold">Mới 100% nguyên hộp (Fullbox)</td>
                </tr>
                <tr>
                  <td className="py-2.5 px-3 font-medium text-gray-500">Bảo hành</td>
                  <td className="py-2.5 px-3 text-gray-800">12 tháng chính hãng tại hệ thống Laptop88</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

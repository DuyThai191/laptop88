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
  Usb,
  Keyboard,
  Volume2,
  Battery,
  Scale,
  Sparkles,
  Palette,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";
import AddToCartActions from "@/components/product/AddToCartActions";
import ProductGallery from "@/components/product/ProductGallery";
import { Product } from "@/types";

export const dynamicParams = true;

async function getProduct(slug: string): Promise<Product | null> {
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
          colors: Array.isArray(d.colors) ? d.colors : [],
          promotionName: d.promotionName,
          promotionDiscount: d.promotionDiscount,
          promotionalPrice: d.promotionalPrice ? Number(d.promotionalPrice) : undefined,
          specs: d.specs || {},
          tags: d.tags || [],
        };
        return mapped;
      }
    }
  } catch {
    // Backend offline hoặc lỗi
  }

  return null;
}

// Helper tìm giá trị thông số theo các từ khóa
function findSpecValue(
  specs: Record<string, string | undefined> | undefined,
  keywords: string[]
): string | undefined {
  if (!specs) return undefined;
  for (const [k, v] of Object.entries(specs)) {
    if (!v) continue;
    const lowerKey = k.toLowerCase().trim();
    if (keywords.some((kw) => lowerKey === kw.toLowerCase() || lowerKey.includes(kw.toLowerCase()))) {
      return String(v);
    }
  }
  return undefined;
}

// Icon tương ứng cho các loại thông số phổ biến
function getSpecIcon(key: string) {
  const k = key.toLowerCase();
  if (k.includes("cpu") || k.includes("vi xử lý") || k.includes("chip")) return Cpu;
  if (k.includes("ram") || k.includes("bộ nhớ")) return Layers;
  if (k.includes("ổ cứng") || k.includes("storage") || k.includes("ssd") || k.includes("hdd")) return HardDrive;
  if (k.includes("card") || k.includes("gpu") || k.includes("đồ họa") || k.includes("vga")) return Gamepad2;
  if (k.includes("màn hình") || k.includes("screen") || k.includes("display")) return Monitor;
  if (k.includes("cổng") || k.includes("port") || k.includes("usb") || k.includes("hdmi")) return Usb;
  if (k.includes("bàn phím") || k.includes("keyboard")) return Keyboard;
  if (k.includes("loa") || k.includes("audio") || k.includes("âm thanh")) return Volume2;
  if (k.includes("pin") || k.includes("battery")) return Battery;
  if (k.includes("trọng lượng") || k.includes("cân nặng") || k.includes("weight")) return Scale;
  return SlidersHorizontal;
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

  // Chuẩn hóa và khử trùng lặp các tên đồng nghĩa (VD: "gpu" và "Card đồ họa" gộp thành 1 dòng duy nhất)
  const normalizedSpecsMap = new Map<string, string>();
  if (product.specs && typeof product.specs === "object") {
    for (const [k, v] of Object.entries(product.specs)) {
      if (!v || !String(v).trim()) continue;
      let standardKey = k.trim();
      const lk = standardKey.toLowerCase();
      if (lk === "cpu" || lk.includes("vi xử lý")) standardKey = "Vi xử lý (CPU)";
      else if (lk === "ram" || lk.includes("bộ nhớ")) standardKey = "Bộ nhớ trong (RAM)";
      else if (lk === "storage" || lk.includes("ổ cứng") || lk === "ssd") standardKey = "Ổ cứng lưu trữ";
      else if (lk === "gpu" || lk === "vga" || lk.includes("card đồ họa") || lk.includes("đồ họa")) standardKey = "Card đồ họa (GPU)";
      else if (lk === "screen" || lk.includes("màn hình")) standardKey = "Màn hình";
      else if (lk === "keyboard" || lk.includes("bàn phím")) standardKey = "Bàn phím";
      else if (lk === "battery" || lk.includes("pin")) standardKey = "Pin";
      else if (lk === "weight" || lk.includes("trọng lượng") || lk.includes("cân nặng")) standardKey = "Trọng lượng";

      if (!normalizedSpecsMap.has(standardKey)) {
        normalizedSpecsMap.set(standardKey, String(v));
      }
    }
  }
  const allSpecsEntries = Array.from(normalizedSpecsMap.entries());

  // Kiểm tra xem sản phẩm có phải Laptop không
  const isLaptop =
    (product.categoryId && product.categoryId >= 101 && product.categoryId <= 105) ||
    (product.categoryName && product.categoryName.toLowerCase().includes("laptop")) ||
    Boolean(findSpecValue(product.specs, ["cpu", "vi xử lý", "ram"]));

  // Lấy các thông số tóm tắt nổi bật THỰC TẾ (không tự bịa khi không có)
  const cpuSummary = findSpecValue(product.specs, ["cpu", "vi xử lý"]);
  const ramSummary = findSpecValue(product.specs, ["ram", "bộ nhớ"]);
  const storageSummary = findSpecValue(product.specs, ["ổ cứng", "storage", "ssd"]);
  const gpuSummary = findSpecValue(product.specs, ["gpu", "card đồ họa", "vga", "đồ họa"]);

  // Danh sách thông số tóm tắt hiển thị
  const highlightSpecs: { label: string; value: string }[] = [];
  if (isLaptop) {
    if (cpuSummary) highlightSpecs.push({ label: "CPU", value: cpuSummary });
    if (ramSummary) highlightSpecs.push({ label: "RAM", value: ramSummary });
    if (storageSummary) highlightSpecs.push({ label: "Ổ cứng", value: storageSummary });
    if (gpuSummary) highlightSpecs.push({ label: "Card đồ họa", value: gpuSummary });
  } else {
    // Với phụ kiện (chuột, bàn phím...): Lấy tối đa 4 thông số thực tế có trong CSDL
    allSpecsEntries.slice(0, 4).forEach(([label, value]) => {
      highlightSpecs.push({ label, value });
    });
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 overflow-x-auto whitespace-nowrap pb-1">
        <Link href="/" className="hover:text-red-600 transition-colors">Trang chủ</Link>
        <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
        <Link href="/laptop" className="hover:text-red-600 transition-colors">Laptop</Link>
        {product.brand && (
          <>
            <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
            <Link href={`/laptop?brand=${product.brand}`} className="hover:text-red-600 transition-colors">
              {product.brand}
            </Link>
          </>
        )}
        <ChevronRight className="w-3 h-3 text-gray-400 shrink-0" />
        <span className="font-semibold text-gray-800 truncate">{product.name}</span>
      </nav>

      {/* Main Product Info (2 columns: Gallery + Details) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-gray-200 rounded-lg p-5 mb-6 shadow-2xs">
        {/* Col 1: Product Image Gallery (5 cols) */}
        <div className="lg:col-span-5 flex flex-col justify-start">
          <ProductGallery images={product.images} productName={product.name} />

          {/* Cam kết bán hàng bên dưới ảnh */}
          <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-3.5 mt-4 text-[11px] text-gray-600">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Bảo hành chính hãng</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RefreshCw className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Đổi mới 15 ngày</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Truck className="w-4 h-4 text-amber-600 shrink-0" />
              <span>Giao toàn quốc</span>
            </div>
          </div>
        </div>

        {/* Col 2: Info, Specs Summary & Actions (7 cols) */}
        <div className="lg:col-span-7 flex flex-col justify-between">
          <div>
            {/* Badges & Title */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              <span className="text-[11px] font-bold px-2 py-0.5 bg-gray-100 text-gray-800 rounded">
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

            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight mb-3 leading-snug">
              {product.name}
            </h1>

            {/* Price Box */}
            <div className="bg-red-50/40 border border-red-200 rounded-lg p-3.5 mb-4 flex items-baseline gap-3 flex-wrap">
              {product.promotionDiscount ? (
                <div className="w-full space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] font-bold bg-red-600 text-white px-2 py-0.5 rounded shadow-2xs">
                      🔥 {product.promotionName || "Chiến dịch khuyến mãi"} (-{product.promotionDiscount}%)
                    </span>
                    <span className="text-xs text-gray-400 line-through">
                      Giá niêm yết: {formatPrice(product.price)}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-3">
                    <span className="text-2xl sm:text-3xl font-black text-red-600">
                      {formatPrice(product.promotionalPrice || product.price)}
                    </span>
                    <span className="text-xs font-semibold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                      Tiết kiệm {formatPrice(product.price - (product.promotionalPrice || product.price))} từ CSDL Khuyến mãi
                    </span>
                  </div>
                </div>
              ) : (
                <>
                  <span className="text-2xl sm:text-3xl font-black text-red-600">
                    {formatPrice(product.price)}
                  </span>
                  {product.originalPrice > product.price && (
                    <>
                      <span className="text-sm text-gray-400 line-through">
                        Giá gốc: {formatPrice(product.originalPrice)}
                      </span>
                      <span className="text-xs font-bold text-red-700 bg-red-100 px-2 py-0.5 rounded">
                        -{discountPercent}%
                      </span>
                    </>
                  )}
                  <span className="text-xs font-semibold px-2 py-0.5 bg-white border border-gray-200 text-gray-700 rounded ml-auto">
                    Mới 100%
                  </span>
                </>
              )}
            </div>

            {/* Tóm tắt thông số nổi bật THỰC TẾ từ CSDL */}
            {highlightSpecs.length > 0 && (
              <div className="mb-5">
                <div className="text-xs text-amber-700 font-semibold mb-2 flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{isLaptop ? "Cấu hình nổi bật của máy:" : "Thông số nổi bật:"}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {highlightSpecs.map((spec, sIdx) => (
                    <div key={sIdx} className="flex items-center gap-2 p-2 bg-gray-50 border border-gray-200 rounded-md">
                      <span className="w-24 text-gray-500 font-medium shrink-0 truncate">{spec.label}:</span>
                      <span className="font-semibold text-gray-800 bg-white px-2 py-0.5 rounded border border-amber-400/80 shadow-2xs truncate flex-1">
                        {spec.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Màu sắc có sẵn từ CSDL MauSac */}
            <div className="mb-4 p-3 bg-gray-50 border border-gray-200 rounded-lg">
              <div className="text-xs text-gray-700 font-semibold mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <Palette className="w-3.5 h-3.5 text-red-600" />
                  <span>Màu sắc có sẵn:</span>
                </div>
                <span className="text-red-700 font-bold text-[11px] bg-red-50 border border-red-200 px-2 py-0.5 rounded">
                  {product.colors && product.colors.length > 0
                    ? product.colors.join(", ")
                    : "Đen tiêu chuẩn"}
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {(product.colors && product.colors.length > 0
                  ? product.colors
                  : ["Đen (Black)"]
                ).map((c, idx) => {
                  const cLower = c.toLowerCase();
                  const dotColor =
                    cLower.includes("đen") || cLower.includes("black")
                      ? "bg-gray-900"
                      : cLower.includes("bạc") || cLower.includes("silver")
                      ? "bg-slate-300"
                      : cLower.includes("xám") || cLower.includes("grey")
                      ? "bg-stone-500"
                      : cLower.includes("trắng") || cLower.includes("white")
                      ? "bg-white"
                      : cLower.includes("xanh") || cLower.includes("blue")
                      ? "bg-blue-600"
                      : "bg-red-600";
                  return (
                    <span
                      key={idx}
                      className="px-2.5 py-1 bg-white border border-red-500 text-gray-900 rounded text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
                    >
                      <span className={`w-2.5 h-2.5 rounded-full border border-gray-300 ${dotColor}`} />
                      <span>{c}</span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Interactive Add To Cart / Buy Now actions */}
            <AddToCartActions productId={product.id} product={product} />
          </div>

          {/* Hộp Thông tin bảo hành & Giao hàng chuẩn phong cách Laptop88 */}
          <div className="mt-5 p-3.5 bg-gray-50 border border-gray-200 rounded-lg text-xs space-y-2">
            <div className="font-bold text-gray-800 flex items-center gap-1.5 pb-1 border-b border-gray-200">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Chính sách bán hàng & Thông tin bảo hành:</span>
            </div>
            <div className="text-gray-600 space-y-1 text-[11px] leading-relaxed">
              <p className="flex items-center gap-1.5 text-green-700 font-medium">
                <Check className="w-3.5 h-3.5 shrink-0" />
                Bảo hành chính hãng 12 - 24 tháng theo tiêu chuẩn nhà sản xuất.
              </p>
              <p className="flex items-center gap-1.5 text-green-700 font-medium">
                <Check className="w-3.5 h-3.5 shrink-0" />
                MIỄN PHÍ GIAO HÀNG TẬN NHÀ: Đơn hàng &gt; 4.000.000đ miễn phí bán kính 5km.
              </p>
              <p className="text-gray-500">
                Hỗ trợ trả góp 0% qua thẻ tín dụng, thủ tục nhanh chóng lấy máy ngay trong ngày.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Detailed Specs Sections (2 columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Product Description (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-gray-200 rounded-lg p-5 shadow-2xs">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-200 mb-4">
            <FileText className="w-4 h-4 text-amber-600" />
            <h2 className="text-base font-bold text-gray-900 tracking-tight">
              Đặc điểm nổi bật & Đánh giá chi tiết
            </h2>
          </div>

          <div className="text-xs text-gray-700 leading-relaxed space-y-3">
            {product.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-gray-800">{product.description}</p>
            ) : isLaptop ? (
              <>
                <p>
                  <strong>{product.name}</strong> là dòng máy tính xách tay tiêu biểu của thương hiệu{" "}
                  <strong>{product.brand}</strong>, đáp ứng trọn vẹn nhu cầu học tập, làm việc văn phòng đa nhiệm và giải trí hàng ngày.
                </p>
                <p>
                  Sở hữu cấu hình tối ưu giúp xử lý công việc mượt mà, khởi động ứng dụng tức thì và độ bền bỉ cao.
                </p>
              </>
            ) : (
              <p>
                <strong>{product.name}</strong> chính hãng thương hiệu <strong>{product.brand}</strong>, chất lượng cao, thiết kế hiện đại và độ bền bỉ vượt trội theo tiêu chuẩn nhà sản xuất.
              </p>
            )}

            {/* Quà tặng kèm theo (Chỉ áp dụng cho laptop) */}
            {isLaptop && (
              <div className="bg-amber-50/50 border border-amber-200 rounded-md p-3.5 mt-4 text-[11px] text-gray-700">
                <div className="font-bold text-amber-800 mb-1 flex items-center gap-1.5">
                  <span>🎁 Quà tặng & Khuyến mại kèm theo máy:</span>
                </div>
                <ul className="list-disc pl-4 space-y-1 text-gray-600">
                  <li>Tặng Balo Laptop thời trang chống sốc cao cấp.</li>
                  <li>Tặng Chuột không dây chính hãng + Lót chuột Laptop88.</li>
                  <li>Miễn phí cài đặt phần mềm và vệ sinh laptop trọn đời máy.</li>
                  <li>Giảm ngay 10% khi nâng cấp thêm RAM hoặc mua thêm phụ kiện kèm máy.</li>
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Right: Dynamic Detailed Specs Table (5 cols) */}
        <div className="lg:col-span-5 bg-white border border-gray-200 rounded-lg p-5 shadow-2xs">
          <div className="flex items-center justify-between pb-3 border-b border-gray-200 mb-4">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-amber-600" />
              <h2 className="text-base font-bold text-gray-900 tracking-tight">
                Thông số kỹ thuật chi tiết
              </h2>
            </div>
            {allSpecsEntries.length > 5 && (
              <span className="text-[11px] text-gray-500 bg-gray-100 border border-gray-200 px-2 py-0.5 rounded font-medium">
                Cuộn/vuốt để xem thêm ↓
              </span>
            )}
          </div>

          {/* Bảng thông số có thanh cuộn / thanh kéo mượt mà */}
          <div className="border border-gray-200 rounded-md overflow-hidden text-xs max-h-[460px] overflow-y-auto">
            <table className="w-full">
              <tbody className="divide-y divide-gray-200">
                <tr className="bg-gray-50/80">
                  <td className="py-2.5 px-3 font-semibold text-gray-600 w-1/3">Thương hiệu</td>
                  <td className="py-2.5 px-3 font-bold text-gray-900">{product.brand}</td>
                </tr>
                {product.categoryName && (
                  <tr>
                    <td className="py-2.5 px-3 font-semibold text-gray-600">Phân khúc</td>
                    <td className="py-2.5 px-3 text-gray-800 font-semibold">{product.categoryName}</td>
                  </tr>
                )}

                {/* Render toàn bộ thông số kỹ thuật động từ CSDL thực tế */}
                {allSpecsEntries.map(([key, value], index) => {
                  const Icon = getSpecIcon(key);
                  return (
                    <tr
                      key={key}
                      className={index % 2 === 0 ? "bg-white" : "bg-gray-50/40"}
                    >
                      <td className="py-2.5 px-3 font-semibold text-gray-600 align-top">
                        <div className="flex items-center gap-1.5">
                          <Icon className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{key}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-3 text-gray-900 font-medium whitespace-pre-line leading-relaxed">
                        {value}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

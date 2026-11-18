"use client";

import { Suspense, useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ChevronRight,
  ArrowRight,
  ShoppingCart,
  Plus,
  Trash2,
  Check,
  Scale,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { formatPrice } from "@/lib/utils";
import { Product } from "@/types";

// Helper tìm giá trị thông số theo từ khóa linh hoạt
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

const STANDARD_SPEC_KEYS = [
  { label: "Vi xử lý (CPU)", keywords: ["cpu", "vi xử lý", "chip"] },
  { label: "Card đồ họa (GPU)", keywords: ["gpu", "card đồ họa", "vga", "đồ họa"] },
  { label: "Bộ nhớ trong (RAM)", keywords: ["ram", "bộ nhớ"] },
  { label: "Ổ cứng lưu trữ", keywords: ["ổ cứng", "storage", "ssd", "hdd"] },
  { label: "Màn hình hiển thị", keywords: ["màn hình", "screen", "display"] },
  { label: "Cổng giao tiếp", keywords: ["cổng giao tiếp", "cổng", "port", "usb", "hdmi"] },
  { label: "Bàn phím", keywords: ["bàn phím", "keyboard"] },
  { label: "Pin", keywords: ["pin", "battery"] },
  { label: "Trọng lượng", keywords: ["trọng lượng", "cân nặng", "weight"] },
];

function CompareTable() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { compareItems, removeFromCompare, clearCompare, addToCompare } = useCompare();

  const [products, setProducts] = useState<Product[]>([]);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [addingSlotIndex, setAddingSlotIndex] = useState<number | null>(null);
  const [searchModalKeyword, setSearchModalKeyword] = useState("");

  // Nạp danh sách sản phẩm từ Backend API
  useEffect(() => {
    fetch("/api/products?size=48")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data?.items && Array.isArray(json.data.items)) {
          setAllProducts(json.data.items);
        }
      })
      .catch(() => {});
  }, []);

  // Nạp sản phẩm: Ưu tiên URL params (?ids=1,2), nếu không lấy từ compareItems
  useEffect(() => {
    const idsParam = searchParams.get("ids");
    if (idsParam && allProducts.length > 0) {
      const idList = idsParam.split(",").map((s) => parseInt(s.trim(), 10)).filter(Boolean);
      const matched = idList
        .map((id) => allProducts.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined);
      if (matched.length > 0) {
        setProducts(matched);
        return;
      }
    }

    if (compareItems.length > 0) {
      setProducts(compareItems);
    } else if (allProducts.length >= 2) {
      setProducts([allProducts[0], allProducts[1]]);
    }
  }, [searchParams, compareItems, allProducts]);

  const handleRemoveItem = (id: number) => {
    removeFromCompare(id);
    const updated = products.filter((p) => p.id !== id);
    setProducts(updated);
    if (updated.length > 0) {
      router.replace(`/so-sanh?ids=${updated.map((p) => p.id).join(",")}`);
    } else {
      router.replace("/laptop");
    }
  };

  const handleAddProductFromModal = (prod: Product) => {
    const res = addToCompare(prod);
    if (!res.success) {
      alert(res.message);
      return;
    }
    const updated = [...products, prod];
    setProducts(updated);
    router.replace(`/so-sanh?ids=${updated.map((p) => p.id).join(",")}`);
    setAddingSlotIndex(null);
    setSearchModalKeyword("");
  };

  const candidateProducts = allProducts.filter((prod) => {
    if (products.some((p) => p.id === prod.id)) return false;
    if (!searchModalKeyword.trim()) return true;
    const q = searchModalKeyword.toLowerCase();
    return (
      prod.name.toLowerCase().includes(q) ||
      prod.brand.toLowerCase().includes(q) ||
      (prod.specs?.cpu && prod.specs.cpu.toLowerCase().includes(q))
    );
  }).slice(0, 6);

  // Thu thập các thông số tùy biến khác ngoài các thông số tiêu chuẩn
  const extraSpecKeys = Array.from(
    new Set(
      products.flatMap((p) => Object.keys(p.specs || {}))
    )
  ).filter((key) => {
    const lk = key.toLowerCase();
    return !STANDARD_SPEC_KEYS.some((std) =>
      std.keywords.some((kw) => lk === kw || lk.includes(kw))
    );
  });

  if (products.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
          <Scale className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 mb-2">Chưa chọn sản phẩm so sánh</h2>
        <p className="text-xs text-gray-500 max-w-md mx-auto mb-6">
          Vui lòng bấm chọn &quot;So sánh&quot; ở danh sách sản phẩm hoặc vào trang chi tiết để đặt lên bàn cân đối chiếu thông số.
        </p>
        <Link
          href="/laptop"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded text-xs font-semibold hover:bg-red-700"
        >
          <span>Khám phá danh sách Laptop</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4">
        <Link href="/" className="hover:text-red-600">Trang chủ</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <Link href="/laptop" className="hover:text-red-600">Laptop</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="font-semibold text-gray-800">So sánh sản phẩm</span>
      </nav>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 mb-4 border-b border-gray-200 gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
            <Scale className="w-5 h-5 text-red-600" />
            <span>So sánh chi tiết cấu hình máy tính</span>
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Đối chiếu cấu hình phần cứng, CPU, RAM, GPU, màn hình và giá bán giữa các model ({products.length}/3 máy)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {products.length < 3 && (
            <button
              type="button"
              onClick={() => setAddingSlotIndex(products.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm máy so sánh</span>
            </button>
          )}
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded text-xs font-semibold cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-gray-400" />
            <span>Xóa so sánh</span>
          </button>
        </div>
      </div>

      {/* Comparison Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-x-auto shadow-2xs">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-gray-100/80 border-b border-gray-200 text-gray-700">
              <th className="p-3.5 font-bold w-1/4 min-w-[160px] border-r border-gray-200">
                Thông số / Model
              </th>
              {products.map((p) => (
                <th key={p.id} className="p-3.5 font-bold min-w-[240px] border-r border-gray-200 last:border-r-0">
                  <div className="flex items-center justify-between">
                    <span className="truncate max-w-[180px]">{p.name}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(p.id)}
                      className="text-gray-400 hover:text-red-600 p-1 cursor-pointer"
                      title="Xóa máy này khỏi so sánh"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </th>
              ))}
              {products.length < 3 && (
                <th className="p-3.5 font-normal text-gray-400 min-w-[200px] text-center bg-gray-50/50">
                  Ô trống
                </th>
              )}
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
                  <Link
                    href={`/laptop/${p.slug}`}
                    className="block w-full aspect-[4/3] max-w-[200px] mx-auto bg-gray-50 border border-gray-100 rounded-md p-2 hover:opacity-95"
                  >
                    {p.images && p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-[11px]">
                        Chưa có ảnh
                      </div>
                    )}
                  </Link>
                </td>
              ))}
              {products.length < 3 && (
                <td className="p-3.5 text-center bg-gray-50/30">
                  <button
                    type="button"
                    onClick={() => setAddingSlotIndex(products.length)}
                    className="w-32 h-24 border-2 border-dashed border-gray-300 hover:border-red-500 rounded-md flex flex-col items-center justify-center text-gray-400 hover:text-red-600 mx-auto transition-colors cursor-pointer"
                  >
                    <Plus className="w-5 h-5 mb-1" />
                    <span className="text-[11px] font-semibold">+ Thêm máy</span>
                  </button>
                </td>
              )}
            </tr>

            {/* 2. Tên sản phẩm */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Tên sản phẩm
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <Link href={`/laptop/${p.slug}`} className="font-bold text-sm text-gray-900 hover:text-red-600 leading-snug">
                    {p.name}
                  </Link>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 3. Thương hiệu */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Thương hiệu
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <span className="font-semibold text-gray-800 bg-gray-100 px-2 py-0.5 rounded text-[11px]">
                    {p.brand}
                  </span>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 4. Giá niêm yết */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá niêm yết
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-400 line-through">
                  {formatPrice(p.originalPrice)}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 5. Giá khuyến mãi */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá bán hiện tại
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <span className="text-base font-black text-red-600">
                    {formatPrice(p.price)}
                  </span>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 6. Tồn kho */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Tình trạng tồn kho
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  {p.stock > 0 ? (
                    <span className="font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded text-[11px] inline-flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      <span>Còn {p.stock} máy</span>
                    </span>
                  ) : (
                    <span className="font-bold text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded text-[11px]">
                      Tạm hết hàng
                    </span>
                  )}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 7 - N: Các thông số kỹ thuật tiêu chuẩn (Động từ DB) */}
            {STANDARD_SPEC_KEYS.map((specConfig) => (
              <tr key={specConfig.label}>
                <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                  {specConfig.label}
                </td>
                {products.map((p) => {
                  const val = findSpecValue(p.specs, specConfig.keywords);
                  return (
                    <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800 font-medium whitespace-pre-line leading-relaxed">
                      {val ? (
                        <span className="bg-amber-50/60 px-2 py-1 rounded border border-amber-200/60 block">
                          {val}
                        </span>
                      ) : (
                        <span className="text-gray-400 italic">Đang cập nhật</span>
                      )}
                    </td>
                  );
                })}
                {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
              </tr>
            ))}

            {/* N + 1: Các thông số mở rộng khác nếu có trong CSDL */}
            {extraSpecKeys.map((key) => (
              <tr key={key}>
                <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                  {key}
                </td>
                {products.map((p) => {
                  const val = p.specs?.[key];
                  return (
                    <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800">
                      {val || <span className="text-gray-400 italic">---</span>}
                    </td>
                  );
                })}
                {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
              </tr>
            ))}

            {/* Thao tác mua hàng */}
            <tr className="bg-gray-50/80">
              <td className="p-3.5 font-bold text-gray-900 border-r border-gray-200">
                Thao tác mua hàng
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <div className="flex flex-col gap-2 max-w-[200px]">
                    <Link
                      href={`/laptop/${p.slug}`}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded text-center font-bold text-xs shadow-xs transition-colors"
                    >
                      Xem chi tiết & Mua
                    </Link>
                  </div>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Modal tìm thêm sản phẩm nếu bấm + Thêm sản phẩm trong bảng */}
      {addingSlotIndex !== null && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-md border border-gray-200 w-full max-w-lg overflow-hidden shadow-xl">
            <div className="p-4 border-b border-gray-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900">Chọn sản phẩm so sánh</h3>
              <button
                type="button"
                onClick={() => setAddingSlotIndex(null)}
                className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-gray-50 border-b border-gray-100">
              <input
                type="text"
                autoFocus
                value={searchModalKeyword}
                onChange={(e) => setSearchModalKeyword(e.target.value)}
                placeholder="Nhập tên laptop muốn đối chiếu (VD: Dell, Lenovo, HP, Asus...)"
                className="w-full h-10 px-3 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600"
              />
            </div>
            <div className="p-2 max-h-72 overflow-y-auto divide-y divide-gray-100">
              {candidateProducts.map((prod) => (
                <div
                  key={prod.id}
                  onClick={() => handleAddProductFromModal(prod)}
                  className="p-2.5 flex items-center justify-between hover:bg-red-50/50 rounded cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white border rounded flex items-center justify-center p-1">
                      {prod.images && prod.images[0] ? (
                        <img src={prod.images[0]} alt={prod.name} className="w-full h-full object-contain" />
                      ) : (
                        <span className="text-[8px] text-gray-400">Ảnh</span>
                      )}
                    </div>
                    <div>
                      <div className="font-semibold text-xs text-gray-900">{prod.name}</div>
                      <div className="text-[11px] text-gray-500">{prod.specs?.cpu || prod.brand}</div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-red-600">{formatPrice(prod.price)}</div>
                </div>
              ))}
              {candidateProducts.length === 0 && (
                <div className="p-6 text-center text-xs text-gray-400">
                  Không tìm thấy máy phù hợp từ khóa
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function ComparePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-xs text-gray-400">Đang chuẩn bị bảng so sánh...</div>}>
      <CompareTable />
    </Suspense>
  );
}

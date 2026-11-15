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
} from "lucide-react";
import { useCompare } from "@/lib/compare-context";
import { formatPrice } from "@/lib/utils";
import { HOT_PRODUCTS, STUDENT_OFFICE_PRODUCTS } from "@/data/mock-data";
import { Product } from "@/types";

const ALL_PRODUCTS: Product[] = [...HOT_PRODUCTS, ...STUDENT_OFFICE_PRODUCTS];

function CompareTable() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { compareItems, removeFromCompare, clearCompare, addToCompare } = useCompare();

  const [products, setProducts] = useState<Product[]>([]);
  const [addingSlotIndex, setAddingSlotIndex] = useState<number | null>(null);
  const [searchModalKeyword, setSearchModalKeyword] = useState("");

  // Nạp sản phẩm: Ưu tiên URL params (?ids=1,2), nếu không lấy từ compareItems
  useEffect(() => {
    const idsParam = searchParams.get("ids");
    if (idsParam) {
      const idList = idsParam.split(",").map((s) => parseInt(s.trim(), 10)).filter(Boolean);
      const matched = idList
        .map((id) => ALL_PRODUCTS.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined);
      if (matched.length > 0) {
        setProducts(matched);
        return;
      }
    }

    if (compareItems.length > 0) {
      setProducts(compareItems);
    } else {
      // Mẫu mặc định nếu chưa chọn gì (Lenovo LOQ và Asus Vivobook / Dell 15 như trong báo cáo)
      const defaultA = ALL_PRODUCTS.find((p) => p.id === 1) || ALL_PRODUCTS[0];
      const defaultB = ALL_PRODUCTS.find((p) => p.id === 4) || ALL_PRODUCTS[1];
      setProducts([defaultA, defaultB]);
    }
  }, [searchParams, compareItems]);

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

  const candidateProducts = ALL_PRODUCTS.filter((prod) => {
    if (products.some((p) => p.id === prod.id)) return false;
    if (!searchModalKeyword.trim()) return true;
    const q = searchModalKeyword.toLowerCase();
    return (
      prod.name.toLowerCase().includes(q) ||
      prod.brand.toLowerCase().includes(q) ||
      (prod.specs?.cpu && prod.specs.cpu.toLowerCase().includes(q))
    );
  }).slice(0, 6);

  if (products.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <Scale className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-gray-900 mb-2">Chưa có sản phẩm nào để so sánh</h2>
        <p className="text-xs text-gray-500 mb-5">
          Vui lòng chọn ít nhất 2 sản phẩm từ danh mục hoặc trang chi tiết để đối chiếu cấu hình.
        </p>
        <Link
          href="/laptop"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white text-xs font-semibold rounded-md hover:bg-red-700"
        >
          <span>Khám phá Laptop</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    );
  }

  const comparisonTitle =
    products.length >= 2
      ? `Bảng so sánh ${products.length} sản phẩm: ${products.map((p) => p.name).join(" và ")}`
      : `So sánh sản phẩm: ${products[0]?.name}`;

  return (
    <div className="max-w-7xl mx-auto px-4 py-4 space-y-5">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500">
        <Link href="/" className="hover:text-red-600">Trang chủ</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <Link href="/laptop" className="hover:text-red-600">Laptop</Link>
        <ChevronRight className="w-3 h-3 text-gray-400" />
        <span className="font-semibold text-gray-800">So sánh sản phẩm</span>
      </nav>

      {/* Main Title Header (theo Hình 3.1.2) */}
      <div className="bg-white border border-gray-200 rounded-md p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-base sm:text-lg font-bold text-gray-900 tracking-tight">
            {comparisonTitle}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Đối chiếu chi tiết cấu hình, giá bán, màn hình và hiệu năng đồ họa giữa các model
          </p>
        </div>

        <div className="flex items-center gap-2">
          {products.length < 3 && (
            <button
              type="button"
              onClick={() => setAddingSlotIndex(products.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-red-50 text-gray-700 hover:text-red-600 border border-gray-300 hover:border-red-300 rounded text-xs font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Thêm sản phẩm</span>
            </button>
          )}
          <button
            type="button"
            onClick={clearCompare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-gray-500 hover:text-red-600 text-xs font-medium cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Xóa hết</span>
          </button>
        </div>
      </div>

      {/* Bảng so sánh 3 cột (hoặc 4 cột) theo đúng chuẩn Hình 3.1.2 */}
      <div className="bg-white border border-gray-200 rounded-md overflow-x-auto shadow-xs">
        <table className="w-full text-xs text-left border-collapse">
          <thead>
            <tr className="bg-gray-100/80 border-b border-gray-200 text-gray-700">
              <th className="p-3.5 font-bold uppercase tracking-wider w-40 shrink-0 text-gray-900 border-r border-gray-200">
                Tiêu chí
              </th>
              {products.map((p, i) => (
                <th key={p.id} className="p-3.5 font-bold text-gray-900 min-w-[240px] border-r border-gray-200 last:border-r-0">
                  <div className="flex items-center justify-between">
                    <span className="text-red-600 uppercase text-[11px] font-black">
                      Sản phẩm {String.fromCharCode(65 + i)}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(p.id)}
                      className="text-gray-400 hover:text-red-600 p-0.5"
                      title="Xóa khỏi so sánh"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </th>
              ))}
              {/* Cột trống nếu mới có 1 hoặc 2 sản phẩm */}
              {products.length < 3 && (
                <th className="p-3.5 text-center min-w-[200px] bg-gray-50/50">
                  <span className="text-gray-400 text-xs font-medium">Ô trống so sánh</span>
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
                  <Link href={`/laptop/${p.slug}`} className="block w-full aspect-[4/3] max-w-[200px] mx-auto bg-gray-50 border border-gray-100 rounded p-2 hover:opacity-95">
                    {p.images && p.images[0] ? (
                      <img src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-[11px]">Ảnh</div>
                    )}
                  </Link>
                </td>
              ))}
              {products.length < 3 && (
                <td className="p-3.5 text-center bg-gray-50/30">
                  <button
                    type="button"
                    onClick={() => setAddingSlotIndex(products.length)}
                    className="w-32 h-24 border-2 border-dashed border-gray-300 hover:border-red-500 rounded flex flex-col items-center justify-center text-gray-400 hover:text-red-600 mx-auto transition-colors cursor-pointer"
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
                  <Link href={`/laptop/${p.slug}`} className="font-bold text-sm text-gray-900 hover:text-red-600">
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

            {/* 4. Giá gốc */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá gốc
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-400 line-through">
                  {formatPrice(p.originalPrice)}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 5. Giá bán */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giá bán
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

            {/* 6. Số lượng còn */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Số lượng còn
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <span className="font-bold text-green-700 bg-green-50 border border-green-200 px-2 py-0.5 rounded text-[11px]">
                    {p.stock} máy có sẵn
                  </span>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 7. Giới thiệu sản phẩm */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Giới thiệu sản phẩm
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-600 leading-relaxed">
                  {p.description || "Phù hợp cho học tập, làm việc văn phòng và giải trí đa phương tiện."}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 8. Trạng thái sản phẩm */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Trạng thái sản phẩm
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    <Check className="w-3 h-3" />
                    <span>{p.status === "ACTIVE" ? "Đang bán" : p.status}</span>
                  </span>
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 9. CPU */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                CPU
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 font-medium text-gray-800">
                  {p.specs?.cpu || "Intel Core i5 / Ultra"}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 10. GPU */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                GPU (Đồ họa)
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800">
                  {p.specs?.gpu || "Intel Graphics / Đồ họa tích hợp"}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 11. RAM */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                RAM
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800">
                  {p.specs?.ram || "16GB DDR5 / LPDDR5"}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 12. Ổ cứng */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Ổ cứng
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800">
                  512GB SSD NVMe PCIe tốc độ cao
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 13. Màn hình */}
            <tr>
              <td className="p-3.5 font-bold text-gray-900 bg-gray-50/70 border-r border-gray-200">
                Màn hình
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0 text-gray-800">
                  {p.specs?.screen || "15.6 inch Full HD (1920x1080)"}
                </td>
              ))}
              {products.length < 3 && <td className="p-3.5 bg-gray-50/30" />}
            </tr>

            {/* 14. Thao tác mua hàng */}
            <tr className="bg-gray-50/80">
              <td className="p-3.5 font-bold text-gray-900 border-r border-gray-200">
                Thao tác
              </td>
              {products.map((p) => (
                <td key={p.id} className="p-3.5 border-r border-gray-200 last:border-r-0">
                  <div className="flex flex-col gap-2 max-w-[200px]">
                    <Link
                      href={`/laptop/${p.slug}`}
                      className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded text-center font-bold text-xs shadow-xs"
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
                className="text-gray-400 hover:text-gray-700 p-1"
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

"use client";

import { Suspense, useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Filter, SlidersHorizontal, Search, FolderTree, X, Check, PackageOpen } from "lucide-react";
import ProductCard from "@/components/home/ProductCard";
import { Product } from "@/types";

interface SubCategoryItem {
  id: number;
  name: string;
}

interface ParentCategoryItem {
  id: number;
  name: string;
  categories?: SubCategoryItem[];
}

const DEFAULT_CATEGORIES_TREE: ParentCategoryItem[] = [
  {
    id: 1,
    name: "Máy tính xách tay",
    categories: [
      { id: 101, name: "Laptop Mới" },
      { id: 102, name: "Laptop Gaming" },
      { id: 103, name: "Laptop Văn phòng" },
      { id: 104, name: "Laptop Đồ họa" },
      { id: 105, name: "Laptop Mỏng nhẹ" },
    ],
  },
  {
    id: 2,
    name: "Linh kiện PC",
    categories: [
      { id: 201, name: "CPU - Bộ vi xử lý" },
      { id: 202, name: "RAM máy tính" },
      { id: 203, name: "Ổ cứng SSD" },
    ],
  },
  {
    id: 3,
    name: "PC - Máy tính để bàn",
    categories: [
      { id: 301, name: "PC Văn phòng S88" },
      { id: 302, name: "PC Gaming" },
    ],
  },
  {
    id: 4,
    name: "Màn hình máy tính",
    categories: [],
  },
  {
    id: 5,
    name: "Bàn ghế gaming",
    categories: [],
  },
  {
    id: 6,
    name: "Phụ kiện máy tính",
    categories: [
      { id: 601, name: "Chuột máy tính" },
      { id: 602, name: "Bàn phím cơ" },
    ],
  },
  {
    id: 7,
    name: "Phụ kiện điện thoại",
    categories: [],
  },
  {
    id: 8,
    name: "Máy tính bảng",
    categories: [],
  },
];

const BRANDS = ["Tất cả", "Dell", "HP", "Lenovo", "MSI", "Asus", "Acer"];

const PRICE_RANGES = [
  { label: "Tất cả mức giá", min: 0, max: Infinity },
  { label: "Dưới 15 triệu", min: 0, max: 15000000 },
  { label: "15 triệu - 25 triệu", min: 15000000, max: 25000000 },
  { label: "15 triệu - 20 triệu", min: 15000000, max: 20000000 },
  { label: "20 triệu - 25 triệu", min: 20000000, max: 25000000 },
  { label: "Trên 25 triệu", min: 25000000, max: Infinity },
];

function matchPriceRangeIndex(minParam: string | null, maxParam: string | null): number {
  const minVal = minParam ? Number(minParam) : 0;
  const maxVal = maxParam ? Number(maxParam) : Infinity;
  if (!minParam && !maxParam) return 0;

  const exactIdx = PRICE_RANGES.findIndex(
    (r) => r.min === minVal && r.max === maxVal
  );
  return exactIdx >= 0 ? exactIdx : 0;
}

function LaptopListing() {
  const searchParams = useSearchParams();

  const initialQuery = searchParams.get("q") || "";
  const initialBrand = searchParams.get("brand") || "Tất cả";
  const categoryParam = searchParams.get("category");
  const parentCategoryParam = searchParams.get("parentCategory");
  const minPriceParam = searchParams.get("minPrice");
  const maxPriceParam = searchParams.get("maxPrice");

  const [categoriesTree, setCategoriesTree] = useState<ParentCategoryItem[]>(DEFAULT_CATEGORIES_TREE);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBrand, setSelectedBrand] = useState(initialBrand);
  const [selectedPriceIndex, setSelectedPriceIndex] = useState(() =>
    matchPriceRangeIndex(minPriceParam, maxPriceParam)
  );
  const [sortBy, setSortBy] = useState("default");

  // Danh sách thương hiệu tự động: gom các hãng mặc định và bất kỳ thương hiệu mới nào được tạo trong CSDL
  const availableBrands = useMemo(() => {
    const brandSet = new Set<string>(["Tất cả", "Dell", "HP", "Lenovo", "MSI", "Asus", "Acer", "Apple"]);
    products.forEach((p) => {
      if (p.brand && p.brand.trim()) {
        brandSet.add(p.brand.trim());
      }
    });
    return Array.from(brandSet);
  }, [products]);

  // 1. Tải danh mục động trực tiếp từ CSDL Backend
  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          setCategoriesTree(json.data);
        }
      })
      .catch(() => {});
  }, []);

  // 2. Xác định danh mục cha và con đang được chọn
  let activeParentCat: ParentCategoryItem | undefined;
  let activeSubCat: SubCategoryItem | undefined;

  const currentCatId = categoryParam ? Number(categoryParam) : null;
  const currentParentId = parentCategoryParam ? Number(parentCategoryParam) : null;

  if (currentCatId) {
    for (const p of categoriesTree) {
      const foundSub = (p.categories || []).find((c) => c.id === currentCatId);
      if (foundSub) {
        activeParentCat = p;
        activeSubCat = foundSub;
        break;
      }
    }
  } else if (currentParentId) {
    activeParentCat = categoriesTree.find((p) => p.id === currentParentId);
  } else {
    // Mặc định nhóm Máy tính xách tay
    activeParentCat = categoriesTree.find((p) => p.id === 1) || categoriesTree[0];
  }

  // Danh sách các danh mục con hiển thị ở Sidebar
  const sidebarSubcategories = activeParentCat?.categories || [];

  useEffect(() => {
    if (initialBrand) {
      setSelectedBrand(initialBrand);
    }
  }, [initialBrand]);

  useEffect(() => {
    setSelectedPriceIndex(matchPriceRangeIndex(minPriceParam, maxPriceParam));
  }, [minPriceParam, maxPriceParam]);

  // 3. Gọi Backend API với đầy đủ tham số lọc
  useEffect(() => {
    const params = new URLSearchParams();
    params.set("size", "48");
    if (categoryParam && categoryParam !== "0") {
      params.set("category", categoryParam);
    }
    if (parentCategoryParam) {
      params.set("parentCategory", parentCategoryParam);
    }
    if (initialBrand && initialBrand !== "Tất cả") {
      params.set("brand", initialBrand);
    }
    if (initialQuery) {
      params.set("q", initialQuery);
    }
    if (minPriceParam) {
      params.set("minPrice", minPriceParam);
    }
    if (maxPriceParam) {
      params.set("maxPrice", maxPriceParam);
    }

    setLoading(true);
    fetch(`/api/products?${params.toString()}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items) {
          setProducts(data.data.items);
        } else {
          setProducts([]);
        }
      })
      .catch(() => {
        setProducts([]);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [categoryParam, parentCategoryParam, initialBrand, initialQuery, minPriceParam, maxPriceParam]);

  // 4. Lọc phụ tại Client (Giá, Hãng, Search text)
  const filtered = products.filter((prod) => {
    // Brand filter
    if (selectedBrand !== "Tất cả" && prod.brand?.toLowerCase() !== selectedBrand.toLowerCase()) {
      return false;
    }

    // Price filter
    const priceRange = PRICE_RANGES[selectedPriceIndex];
    if (prod.price < priceRange.min || prod.price > priceRange.max) return false;

    // Search query filter
    if (initialQuery) {
      const q = initialQuery.toLowerCase();
      const matchName = prod.name?.toLowerCase().includes(q);
      const matchBrand = prod.brand?.toLowerCase().includes(q);
      const matchCpu = prod.specs?.cpu?.toLowerCase().includes(q);
      if (!matchName && !matchBrand && !matchCpu) return false;
    }

    return true;
  });

  // Sort
  if (sortBy === "price-asc") {
    filtered.sort((a, b) => a.price - b.price);
  } else if (sortBy === "price-desc") {
    filtered.sort((a, b) => b.price - a.price);
  }

  // Tên tiêu đề trang hiển thị
  const pageTitle = activeSubCat
    ? `${activeSubCat.name} chính hãng`
    : activeParentCat
    ? `${activeParentCat.name} chính hãng`
    : "Tất cả sản phẩm chính hãng";

  const pageDescription = activeSubCat
    ? `Danh sách sản phẩm thuộc phân khúc ${activeSubCat.name} tại hệ thống Laptop88`
    : activeParentCat
    ? `Các dòng sản phẩm ${activeParentCat.name} chính hãng, giá tốt nhất với nhiều ưu đãi`
    : "Hệ thống bán lẻ máy tính, laptop và linh kiện chính hãng Laptop88";

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      {/* Breadcrumbs */}
      <nav className="flex items-center gap-1.5 text-xs text-gray-500 mb-4 flex-wrap">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
        {activeParentCat && (
          <>
            <Link
              href={`/laptop?parentCategory=${activeParentCat.id}`}
              className={`hover:text-red-600 ${!activeSubCat && !initialQuery ? "text-gray-900 font-semibold" : ""}`}
            >
              {activeParentCat.name}
            </Link>
          </>
        )}
        {activeSubCat && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-red-600 font-bold">{activeSubCat.name}</span>
          </>
        )}
        {initialQuery && (
          <>
            <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
            <span className="text-gray-700">Tìm kiếm: &ldquo;{initialQuery}&rdquo;</span>
          </>
        )}
      </nav>

      {/* Page Title / Search Results Header */}
      {initialQuery ? (
        <div className="bg-white border border-gray-200 rounded-md p-4 mb-4 shadow-xs">
          <div className="flex items-center gap-2 text-xs text-red-600 font-bold uppercase tracking-wider mb-1">
            <Search className="w-3.5 h-3.5" />
            <span>Kết quả tìm kiếm sản phẩm</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            Kết quả tìm kiếm: &ldquo;{initialQuery}&rdquo;
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Tìm thấy {filtered.length} sản phẩm phù hợp theo tên, thương hiệu hoặc thông số kỹ thuật
          </p>
        </div>
      ) : (
        <div className="mb-4">
          <h1 className="text-xl font-black text-gray-900 tracking-tight">
            {pageTitle}
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            {pageDescription}
          </p>
        </div>
      )}

      <div className="grid grid-cols-12 gap-6">
        {/* Sidebar Filters */}
        <aside className="col-span-12 lg:col-span-3 space-y-5">
          {/* Category Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <FolderTree className="w-3.5 h-3.5 text-red-600" />
                <span>{activeParentCat ? activeParentCat.name : "Danh mục"}</span>
              </h3>
              {currentCatId && (
                <Link
                  href={activeParentCat ? `/laptop?parentCategory=${activeParentCat.id}` : "/laptop"}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Xem tất cả
                </Link>
              )}
            </div>

            <div className="space-y-1">
              {/* Tất cả của nhóm cha */}
              {activeParentCat && (
                <Link
                  href={`/laptop?parentCategory=${activeParentCat.id}`}
                  className={`w-full text-left text-xs px-2.5 py-2 rounded-md transition-colors flex items-center justify-between ${
                    !currentCatId
                      ? "bg-red-50 text-red-600 font-bold border border-red-200"
                      : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                  }`}
                >
                  <span>Tất cả {activeParentCat.name}</span>
                </Link>
              )}

              {/* Danh sách danh mục con động */}
              {sidebarSubcategories.map((sub) => {
                const isActive = currentCatId === sub.id;
                return (
                  <Link
                    key={sub.id}
                    href={`/laptop?category=${sub.id}`}
                    className={`w-full text-left text-xs px-2.5 py-2 rounded-md transition-colors flex items-center justify-between ${
                      isActive
                        ? "bg-red-50 text-red-600 font-bold border border-red-200"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <span>{sub.name}</span>
                  </Link>
                );
              })}

              {sidebarSubcategories.length === 0 && (
                <p className="text-[11px] text-gray-400 italic py-1 px-2.5">
                  Chưa có phân mục con
                </p>
              )}
            </div>
          </div>

          {/* Brand Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <Filter className="w-3.5 h-3.5 text-red-600" />
                <span>Hãng sản xuất</span>
              </h3>
              {selectedBrand !== "Tất cả" && (
                <button
                  onClick={() => setSelectedBrand("Tất cả")}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {availableBrands.map((brand) => {
                const isActive = selectedBrand === brand;
                return (
                  <button
                    key={brand}
                    onClick={() => setSelectedBrand(brand)}
                    className={`px-3 py-1.5 text-xs rounded-md border transition-colors cursor-pointer ${
                      isActive
                        ? "border-red-600 bg-red-50 text-red-600 font-bold"
                        : "border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    {brand}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price Range Filter */}
          <div className="bg-white border border-gray-200 rounded-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-red-600" />
                <span>Mức giá</span>
              </h3>
              {selectedPriceIndex !== 0 && (
                <button
                  onClick={() => setSelectedPriceIndex(0)}
                  className="text-[11px] text-red-600 hover:underline font-medium cursor-pointer"
                >
                  Xóa lọc
                </button>
              )}
            </div>
            <div className="space-y-1">
              {PRICE_RANGES.map((range, index) => {
                const isActive = selectedPriceIndex === index;
                return (
                  <button
                    key={range.label}
                    onClick={() => setSelectedPriceIndex(index)}
                    className={`w-full text-left text-xs px-2.5 py-1.5 rounded transition-colors flex items-center justify-between cursor-pointer ${
                      isActive
                        ? "bg-red-50 text-red-600 font-bold"
                        : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                    }`}
                  >
                    <span>{range.label}</span>
                    {isActive && <Check className="w-3.5 h-3.5 text-red-600" />}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Product Grid Area */}
        <section className="col-span-12 lg:col-span-9">
          {/* Top Sort & Count Bar */}
          <div className="bg-white border border-gray-200 rounded-md px-4 py-2.5 mb-4 flex items-center justify-between flex-wrap gap-3">
            <div className="text-xs text-gray-600">
              Tìm thấy <strong className="text-red-600 font-bold">{filtered.length}</strong> sản phẩm
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500">Sắp xếp theo:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="h-8 border border-gray-300 rounded px-2 bg-white text-gray-700 focus:outline-none focus:border-red-600 text-xs cursor-pointer"
              >
                <option value="default">Mới nhất</option>
                <option value="price-asc">Giá tăng dần</option>
                <option value="price-desc">Giá giảm dần</option>
              </select>
            </div>
          </div>

          {/* Active Filter Tags */}
          {(currentCatId !== null || currentParentId !== null || selectedBrand !== "Tất cả" || selectedPriceIndex !== 0) && (
            <div className="flex flex-wrap items-center gap-2 mb-4 bg-gray-50 border border-gray-200 rounded-md p-2.5 text-xs">
              <span className="text-gray-500 font-medium">Đang lọc theo:</span>

              {activeSubCat && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Phân mục: {activeSubCat.name}</span>
                  <Link
                    href={activeParentCat ? `/laptop?parentCategory=${activeParentCat.id}` : "/laptop"}
                    className="hover:text-red-800"
                  >
                    <X className="w-3 h-3" />
                  </Link>
                </span>
              )}

              {selectedBrand !== "Tất cả" && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Hãng: {selectedBrand}</span>
                  <button onClick={() => setSelectedBrand("Tất cả")} className="hover:text-red-800 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              {selectedPriceIndex !== 0 && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white border border-gray-300 rounded-md text-red-600 font-semibold shadow-2xs">
                  <span>Giá: {PRICE_RANGES[selectedPriceIndex].label}</span>
                  <button onClick={() => setSelectedPriceIndex(0)} className="hover:text-red-800 cursor-pointer">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}

              <Link
                href="/laptop"
                onClick={() => {
                  setSelectedBrand("Tất cả");
                  setSelectedPriceIndex(0);
                }}
                className="text-[11px] text-gray-500 hover:text-red-600 underline ml-auto cursor-pointer"
              >
                Xóa tất cả bộ lọc
              </Link>
            </div>
          )}

          {/* Grid */}
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="bg-white border border-gray-200 rounded-md p-3.5 animate-pulse min-h-[300px]">
                  <div className="w-full aspect-[4/3] bg-gray-100 rounded-md mb-3" />
                  <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-100 rounded w-1/2 mb-3" />
                  <div className="h-3 bg-gray-100 rounded w-full mb-1" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : filtered.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map((prod) => (
                <ProductCard key={prod.id} product={prod} />
              ))}
            </div>
          ) : (
            <div className="bg-white border border-gray-200 rounded-md p-12 text-center text-xs text-gray-600 space-y-3 shadow-xs">
              <div className="w-12 h-12 bg-red-50 text-red-600 rounded-full flex items-center justify-center mx-auto">
                <PackageOpen className="w-6 h-6" />
              </div>
              <div className="text-base font-bold text-gray-900">
                Chưa có sản phẩm nào trong danh mục này
              </div>
              <p className="text-xs text-gray-500 max-w-md mx-auto leading-relaxed">
                {activeSubCat
                  ? `Hiện tại chưa có sản phẩm nào thuộc phân mục "${activeSubCat.name}". Quý khách có thể vào trang Quản trị để thêm sản phẩm mới vào danh mục này.`
                  : activeParentCat
                  ? `Hiện tại chưa có sản phẩm nào thuộc danh mục "${activeParentCat.name}". Quý khách vui lòng chọn danh mục khác hoặc thêm sản phẩm trong Quản trị.`
                  : "Không tìm thấy sản phẩm nào phù hợp với điều kiện tìm kiếm hiện tại."}
              </p>
              <div className="pt-2">
                <Link
                  href="/laptop"
                  onClick={() => {
                    setSelectedBrand("Tất cả");
                    setSelectedPriceIndex(0);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-semibold rounded text-xs transition-colors cursor-pointer"
                >
                  <span>Xem tất cả sản phẩm</span>
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function LaptopPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-gray-400">Đang tải danh sách...</div>}>
      <LaptopListing />
    </Suspense>
  );
}

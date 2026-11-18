"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ChevronRight } from "lucide-react";

interface SubCategoryItem {
  id: number;
  name: string;
}

interface ParentCategoryItem {
  id: number;
  name: string;
  categories?: SubCategoryItem[];
}

const DEFAULT_CATEGORIES: ParentCategoryItem[] = [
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

export default function Subnav() {
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [categories, setCategories] = useState<ParentCategoryItem[]>(DEFAULT_CATEGORIES);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data) && json.data.length > 0) {
          const mapped: ParentCategoryItem[] = json.data.map((p: any) => ({
            id: p.id,
            name: p.name,
            categories: (p.categories || []).map((c: any) => ({
              id: c.id,
              name: c.name,
            })),
          }));
          setCategories(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const activeCat = categories.find((c) => c.id === hoveredCategory);

  return (
    <div className="bg-white border-b border-gray-200 text-sm font-medium relative z-30">
      <div className="max-w-7xl mx-auto px-4 flex items-center">
        {/* Category Trigger Button & Mega Menu Container */}
        <div
          className="w-[240px] shrink-0 border-r border-gray-200 relative"
          onMouseEnter={() => {
            if (!isHome) setIsDropdownOpen(true);
          }}
          onMouseLeave={() => {
            if (!isHome) {
              setIsDropdownOpen(false);
              setHoveredCategory(null);
            }
          }}
        >
          <div
            onClick={() => {
              if (!isHome) setIsDropdownOpen((prev) => !prev);
            }}
            className="flex items-center gap-2 py-2.5 px-3 bg-[#ce181e] text-white font-semibold rounded-t-md cursor-pointer hover:bg-[#b01318] select-none transition-colors"
          >
            <Menu className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Danh mục sản phẩm</span>
          </div>

          {/* Mega Menu Dropdown: Chỉ xổ xuống ở các trang khác (khi !isHome), còn ở trang chủ menu đã fix cố định dưới HeroSection */}
          {!isHome && isDropdownOpen && (
            <div className="absolute top-full left-0 w-[240px] bg-white border border-gray-200 shadow-xl rounded-b-md z-50 animate-in fade-in duration-100">
              <ul className="divide-y divide-gray-100 text-xs">
                {categories.map((cat) => {
                  const isHovered = hoveredCategory === cat.id;
                  return (
                    <li
                      key={cat.id}
                      onMouseEnter={() => setHoveredCategory(cat.id)}
                    >
                      <Link
                        href={`/laptop?parentCategory=${cat.id}`}
                        onClick={() => setIsDropdownOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-2.5 transition-colors group ${
                          isHovered
                            ? "bg-red-50 text-red-600 font-bold"
                            : "text-gray-700 hover:text-red-600 hover:bg-gray-50"
                        }`}
                      >
                        <span className="font-medium">{cat.name}</span>
                        <ChevronRight
                          className={`w-3.5 h-3.5 transition-transform ${
                            isHovered
                              ? "text-red-600 translate-x-1"
                              : "text-gray-400 group-hover:text-red-600 group-hover:translate-x-0.5"
                          }`}
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              {/* Flyout Subcategory Popover */}
              {activeCat && activeCat.categories && activeCat.categories.length > 0 && (
                <div
                  className="hidden lg:block absolute left-full top-0 ml-1.5 w-72 bg-white border border-gray-200 rounded-md shadow-2xl p-4 z-50 animate-in fade-in duration-150"
                  onMouseEnter={() => setHoveredCategory(activeCat.id)}
                >
                  <div className="text-xs font-bold text-gray-900 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>{activeCat.name}</span>
                    <Link
                      href={`/laptop?parentCategory=${activeCat.id}`}
                      onClick={() => setIsDropdownOpen(false)}
                      className="text-[11px] text-red-600 hover:underline font-normal"
                    >
                      Xem tất cả &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 gap-1.5 pt-2.5">
                    {activeCat.categories.map((sub) => (
                      <Link
                        key={sub.id}
                        href={`/laptop?category=${sub.id}`}
                        onClick={() => setIsDropdownOpen(false)}
                        className="px-2.5 py-1.5 rounded text-xs text-gray-700 hover:bg-red-50 hover:text-red-600 font-medium transition-colors flex items-center justify-between group"
                      >
                        <span>{sub.name}</span>
                        <ChevronRight className="w-3 h-3 text-gray-300 group-hover:text-red-600 group-hover:translate-x-0.5" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Subnav links: Chỉ để lại Tin tức công nghệ và Hỗ trợ mua hàng */}
        <nav className="flex items-center gap-6 pl-6 text-xs text-gray-700 overflow-x-auto whitespace-nowrap">
          <Link
            href="/tin-tuc"
            className="py-2.5 hover:text-red-600 transition-colors font-medium flex items-center gap-1"
          >
            <span>Tin tức công nghệ</span>
          </Link>
          <Link
            href="/ho-tro-mua-hang"
            className="py-2.5 hover:text-red-600 transition-colors font-medium flex items-center gap-1"
          >
            <span>Hỗ trợ mua hàng</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

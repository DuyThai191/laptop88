"use client";

import Link from "next/link";
import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Phone,
  ShoppingCart,
  User as UserIcon,
  LogOut,
  Shield,
  Package,
  Menu,
  X,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

interface SubCategoryItem {
  id: number;
  name: string;
}

interface ParentCategoryItem {
  id: number;
  name: string;
  categories?: SubCategoryItem[];
}

export default function Header() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchError, setSearchError] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [cartCount, setCartCount] = useState(0);

  // Mega menu (desktop) & Drawer (mobile)
  const [categories, setCategories] = useState<ParentCategoryItem[]>([]);
  const [megaOpen, setMegaOpen] = useState(false);
  const [hoveredCatId, setHoveredCatId] = useState<number | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [expandedMobileCatId, setExpandedMobileCatId] = useState<number | null>(null);

  const megaRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const fetchCartCount = useCallback(async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const res = await fetch("/api/cart", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        credentials: "include",
      });
      if (!res.ok) {
        setCartCount(0);
        return;
      }
      const data = await res.json();
      if (data?.success && data?.data) {
        const count =
          typeof data.data.totalQuantity === "number"
            ? data.data.totalQuantity
            : Array.isArray(data.data.items)
            ? data.data.items.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0)
            : 0;
        setCartCount(count);
      } else {
        setCartCount(0);
      }
    } catch {
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;

    // 1. Kiểm tra người dùng đang đăng nhập
    fetch("/api/users/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data) {
          setCurrentUser(data.data);
        } else {
          setCurrentUser(null);
        }
      })
      .catch(() => setCurrentUser(null));

    // 2. Nạp danh mục cha/con động từ /api/categories (không hardcode ID)
    fetch("/api/categories")
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.data && Array.isArray(json.data)) {
          const mapped: ParentCategoryItem[] = json.data.map((p: any) => ({
            id: p.id,
            name: p.name,
            categories: Array.isArray(p.categories)
              ? p.categories.map((c: any) => ({ id: c.id, name: c.name }))
              : [],
          }));
          setCategories(mapped);
          if (mapped.length > 0) {
            setHoveredCatId(mapped[0].id);
          }
        }
      })
      .catch(() => {});

    // 3. Tải số lượng giỏ hàng & lắng nghe sự kiện cart-updated
    fetchCartCount();
    const handleCartUpdated = () => fetchCartCount();
    window.addEventListener("cart-updated", handleCartUpdated);
    return () => window.removeEventListener("cart-updated", handleCartUpdated);
  }, [fetchCartCount]);

  // Đóng mega menu khi click bên ngoài
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchError(true);
      return;
    }
    setSearchError(false);
    setDrawerOpen(false);
    router.push(`/laptop?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network error on logout
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      sessionStorage.clear();
      setCurrentUser(null);
      setCartCount(0);
      setDrawerOpen(false);
      window.dispatchEvent(new Event("cart-updated"));
      window.location.replace("/");
    }
  };

  const activeParent = categories.find((c) => c.id === hoveredCatId) || categories[0];

  return (
    <>
      <header className="bg-[#ce181e] sticky top-0 z-40 shadow-md text-white">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 sm:gap-3 lg:gap-4">
          {/* Mobile Drawer Trigger (< lg) */}
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Mở menu danh mục"
            className="lg:hidden p-2 -ml-1 rounded-md hover:bg-white/15 text-white shrink-0 cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Logo */}
          <Link href="/" className="flex flex-col shrink-0 group">
            <span className="text-xl sm:text-2xl font-black tracking-tight text-white leading-none group-hover:opacity-95">
              Laptop88
            </span>
            <span className="hidden sm:block text-[9px] font-semibold text-red-100 uppercase tracking-wider mt-0.5">
              Laptop chất - Giá thật
            </span>
          </Link>

          {/* Desktop Category Mega Menu Trigger (>= lg) */}
          <div
            ref={megaRef}
            className="hidden lg:block relative shrink-0"
            onMouseEnter={() => setMegaOpen(true)}
            onMouseLeave={() => setMegaOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMegaOpen((prev) => !prev)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold transition-colors cursor-pointer select-none"
            >
              <Menu className="w-4 h-4" />
              <span>Danh mục</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
            </button>

            {megaOpen && categories.length > 0 && (
              <div className="absolute left-0 top-full pt-2 z-50">
                <div className="bg-white text-gray-900 rounded-lg shadow-2xl border border-gray-200 flex min-w-[540px] overflow-hidden">
                  {/* Cột danh mục cha */}
                  <ul className="w-56 border-r border-gray-100 py-1.5 bg-gray-50/70 shrink-0">
                    {categories.map((cat) => {
                      const isActive = activeParent?.id === cat.id;
                      return (
                        <li
                          key={cat.id}
                          onMouseEnter={() => setHoveredCatId(cat.id)}
                        >
                          <Link
                            href={`/laptop?parentCategory=${cat.id}`}
                            onClick={() => setMegaOpen(false)}
                            className={`flex items-center justify-between px-3.5 py-2.5 text-xs transition-colors ${
                              isActive
                                ? "bg-white text-[#ce181e] font-bold"
                                : "text-gray-700 hover:bg-white hover:text-[#ce181e] font-medium"
                            }`}
                          >
                            <span className="truncate">{cat.name}</span>
                            <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Cột danh mục con */}
                  <div className="flex-1 p-4 min-h-[220px]">
                    {activeParent && (
                      <>
                        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-gray-100">
                          <span className="text-xs font-bold text-gray-900 uppercase tracking-wide">
                            {activeParent.name}
                          </span>
                          <Link
                            href={`/laptop?parentCategory=${activeParent.id}`}
                            onClick={() => setMegaOpen(false)}
                            className="text-[11px] font-semibold text-[#ce181e] hover:underline"
                          >
                            Xem tất cả &rarr;
                          </Link>
                        </div>

                        {activeParent.categories && activeParent.categories.length > 0 ? (
                          <div className="grid grid-cols-2 gap-1.5">
                            {activeParent.categories.map((sub) => (
                              <Link
                                key={sub.id}
                                href={`/laptop?category=${sub.id}`}
                                onClick={() => setMegaOpen(false)}
                                className="px-2.5 py-2 rounded-md text-xs text-gray-700 hover:bg-red-50 hover:text-[#ce181e] font-medium transition-colors truncate"
                              >
                                {sub.name}
                              </Link>
                            ))}
                          </div>
                        ) : (
                          <p className="text-xs text-gray-400">
                            Bấm &ldquo;Xem tất cả&rdquo; để xem các sản phẩm thuộc mục này.
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Search Bar (1 hàng trên mọi độ rộng) */}
          <form noValidate onSubmit={handleSearch} className="flex-1 min-w-0 max-w-xl relative">
            <div className="relative flex items-center">
              <input
                type="text"
                name="q"
                maxLength={150}
                suppressHydrationWarning
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  if (searchError) setSearchError(false);
                }}
                placeholder="Tìm laptop, linh kiện..."
                className="w-full h-9 sm:h-10 pl-3 sm:pl-4 pr-10 sm:pr-11 text-xs sm:text-sm bg-white text-gray-900 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 placeholder:text-gray-400 shadow-sm"
              />
              <button
                type="submit"
                suppressHydrationWarning
                className="absolute right-1 top-1 bottom-1 px-2.5 sm:px-3 bg-[#ce181e] hover:bg-[#b01419] rounded-md flex items-center justify-center text-white cursor-pointer transition-colors"
                title="Tìm kiếm"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
            {searchError && (
              <div className="absolute left-0 top-full mt-1 bg-amber-400 text-gray-900 font-semibold text-xs px-3 py-1 rounded shadow-md z-50 whitespace-nowrap">
                Vui lòng nhập từ khóa tìm kiếm
              </div>
            )}
          </form>

          {/* Hotline, Cart & Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 lg:gap-3 shrink-0 text-white">
            {/* Hotline (ẩn dưới xl để không chật trên 768/390, có trong Drawer trên mobile) */}
            <a
              href="tel:02471069999"
              className="hidden xl:flex items-center gap-2 hover:text-red-100 transition-colors"
            >
              <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="text-left leading-tight">
                <div className="text-red-100 text-[10px]">Tư vấn mua hàng</div>
                <div className="font-bold text-white text-xs">024.7106.9999</div>
              </div>
            </a>

            {/* Cart */}
            <Link
              href="/gio-hang"
              className="flex items-center gap-1.5 text-white hover:text-red-100 text-xs font-semibold px-2 py-1.5 rounded-md hover:bg-white/10 transition-colors"
              title="Giỏ hàng"
            >
              <div className="relative">
                <ShoppingCart className="w-5 h-5 text-white" />
                <span className="absolute -top-1.5 -right-2 bg-amber-400 text-gray-900 text-[10px] font-black px-1.5 py-0.2 rounded-full min-w-[18px] text-center">
                  {cartCount}
                </span>
              </div>
              <span className="hidden md:inline">Giỏ hàng</span>
            </Link>

            {/* Auth Area */}
            <div className="flex items-center gap-1.5 sm:gap-2 border-l border-white/25 pl-1.5 sm:pl-2.5">
              {currentUser ? (
                <div className="flex items-center gap-1.5 text-xs">
                  {currentUser.role === "ADMIN" ? (
                    <Link
                      href="/admin"
                      className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 bg-gray-900 text-white font-medium rounded-md hover:bg-black transition-colors"
                      title="Vào trang quản trị"
                    >
                      <Shield className="w-3.5 h-3.5 text-amber-400" />
                      <span className="hidden md:inline">Quản trị</span>
                    </Link>
                  ) : (
                    <Link
                      href="/don-hang"
                      className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-md font-medium transition-colors"
                      title="Xem đơn hàng của tôi"
                    >
                      <Package className="w-3.5 h-3.5 text-white" />
                      <span className="hidden md:inline">Đơn hàng</span>
                    </Link>
                  )}
                  <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 bg-white/20 rounded-md text-white font-semibold">
                    <UserIcon className="w-3.5 h-3.5 text-white shrink-0" />
                    <span className="max-w-[75px] lg:max-w-[110px] truncate">{currentUser.fullName}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="p-1.5 text-white/85 hover:text-white hover:bg-white/15 rounded-md transition-colors cursor-pointer"
                    title="Đăng xuất"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <Link
                    href="/dang-nhap"
                    className="flex items-center gap-1 text-xs font-semibold px-2 sm:px-2.5 py-1.5 text-white border border-white/40 rounded-md hover:bg-white/10 transition-colors"
                    title="Đăng nhập"
                  >
                    <UserIcon className="w-3.5 h-3.5 text-white" />
                    <span className="hidden sm:inline">Đăng nhập</span>
                  </Link>
                  <Link
                    href="/dang-ky"
                    className="hidden md:inline-block text-xs font-bold px-2.5 py-1.5 bg-white text-[#ce181e] rounded-md hover:bg-gray-100 transition-colors shadow-xs"
                  >
                    Đăng ký
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile / Tablet Drawer Menu (< lg) */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />

          {/* Drawer Panel */}
          <div className="relative z-10 w-[84%] max-w-xs bg-white text-gray-900 h-full shadow-2xl flex flex-col overflow-hidden">
            <div className="bg-[#ce181e] text-white px-4 py-3.5 flex items-center justify-between">
              <span className="font-black text-base tracking-tight">Danh mục Laptop88</span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Đóng menu"
                className="p-1 rounded hover:bg-white/15 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
              {/* Danh mục từ /api/categories */}
              <div className="py-2">
                {categories.map((cat) => {
                  const hasSubs = Boolean(cat.categories && cat.categories.length > 0);
                  const isExpanded = expandedMobileCatId === cat.id;
                  return (
                    <div key={cat.id}>
                      <div className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50">
                        <Link
                          href={`/laptop?parentCategory=${cat.id}`}
                          onClick={() => setDrawerOpen(false)}
                          className="text-sm font-semibold text-gray-800 hover:text-[#ce181e] flex-1"
                        >
                          {cat.name}
                        </Link>
                        {hasSubs && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobileCatId(isExpanded ? null : cat.id)
                            }
                            aria-label={`Mở rộng ${cat.name}`}
                            className="p-1 text-gray-500 hover:text-[#ce181e] cursor-pointer"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {hasSubs && isExpanded && (
                        <div className="bg-gray-50 px-6 py-1.5 space-y-1">
                          {cat.categories!.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/laptop?category=${sub.id}`}
                              onClick={() => setDrawerOpen(false)}
                              className="block py-1.5 text-xs font-medium text-gray-700 hover:text-[#ce181e]"
                            >
                              {sub.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Tiện ích & Tài khoản trong Drawer */}
              <div className="p-4 space-y-2.5 text-xs">
                <a
                  href="tel:02471069999"
                  className="flex items-center gap-2 font-bold text-[#ce181e]"
                >
                  <Phone className="w-4 h-4" />
                  <span>Hotline tư vấn: 024.7106.9999</span>
                </a>

                {currentUser ? (
                  <div className="pt-2 border-t border-gray-100 space-y-2">
                    <div className="font-semibold text-gray-800">
                      Xin chào, {currentUser.fullName}
                    </div>
                    <Link
                      href={currentUser.role === "ADMIN" ? "/admin" : "/don-hang"}
                      onClick={() => setDrawerOpen(false)}
                      className="block py-1.5 font-medium text-gray-700 hover:text-[#ce181e]"
                    >
                      {currentUser.role === "ADMIN" ? "Trang quản trị" : "Đơn hàng của tôi"}
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="text-red-600 font-semibold hover:underline cursor-pointer"
                    >
                      Đăng xuất
                    </button>
                  </div>
                ) : (
                  <div className="pt-2 border-t border-gray-100 flex items-center gap-2">
                    <Link
                      href="/dang-nhap"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 text-center py-2 rounded-md bg-[#ce181e] text-white font-bold"
                    >
                      Đăng nhập
                    </Link>
                    <Link
                      href="/dang-ky"
                      onClick={() => setDrawerOpen(false)}
                      className="flex-1 text-center py-2 rounded-md border border-gray-300 text-gray-800 font-bold"
                    >
                      Đăng ký
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import Link from "next/link";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, Phone, ShoppingCart, User as UserIcon, LogOut, Shield, Package } from "lucide-react";

interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

export default function Header() {
  const [searchTerm, setSearchTerm] = useState("");
  const [searchError, setSearchError] = useState(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [cartCount, setCartCount] = useState(0);
  const router = useRouter();

  const fetchCartCount = useCallback(async () => {
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      const res = await fetch("/api/cart", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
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
    // Check if user is currently logged in
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    fetch("/api/users/me", {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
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

    // Tải số lượng giỏ hàng ban đầu và lắng nghe sự kiện cập nhật giỏ hàng
    fetchCartCount();

    const handleCartUpdated = () => {
      fetchCartCount();
    };

    window.addEventListener("cart-updated", handleCartUpdated);
    return () => {
      window.removeEventListener("cart-updated", handleCartUpdated);
    };
  }, [fetchCartCount]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setSearchError(true);
      setTimeout(() => setSearchError(false), 3000);
      return;
    }
    setSearchError(false);
    router.push(`/laptop?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      setCurrentUser(null);
      setCartCount(0);
      window.location.href = "/";
    } catch {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      window.location.href = "/";
    }
  };

  return (
    <header className="bg-[#ce181e] sticky top-0 z-40 shadow-md text-white">
      <div className="max-w-7xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3 md:gap-5">
        {/* Logo */}
        <Link href="/" className="flex flex-col shrink-0 group">
          <div className="flex items-center gap-1.5">
            <span className="text-2xl font-black tracking-tight text-white group-hover:opacity-95">
              Laptop88
            </span>
          </div>
          <span className="text-[10px] font-semibold text-red-100 uppercase tracking-wider">
            Laptop chất - Giá thật
          </span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 min-w-[240px] max-w-2xl relative">
          <div className="relative flex items-center">
            <input
              type="text"
              suppressHydrationWarning
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (searchError) setSearchError(false);
              }}
              placeholder="Bạn cần tìm Laptop, PC hay linh kiện gì?"
              className="w-full h-10 pl-4 pr-12 text-sm bg-white text-gray-900 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-300 placeholder:text-gray-400 placeholder:text-xs sm:placeholder:text-sm shadow-sm"
            />
            <button
              type="submit"
              suppressHydrationWarning
              className="absolute right-1 top-1 bottom-1 px-3.5 bg-[#ce181e] hover:bg-[#b01419] rounded-md flex items-center justify-center text-white cursor-pointer transition-colors shadow-xs"
              title="Tìm kiếm"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
          {searchError && (
            <div className="absolute left-0 top-full mt-1 bg-amber-400 text-gray-900 font-semibold text-xs px-3 py-1 rounded shadow-md z-50">
              Vui lòng nhập từ khóa tìm kiếm
            </div>
          )}
        </form>

        {/* Hotline, Cart & Auth */}
        <div className="flex items-center gap-2.5 sm:gap-4 shrink-0 text-white">
          {/* Hotline */}
          <a
            href="tel:02471069999"
            className="flex items-center gap-2 hover:text-red-100 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-white/15 flex items-center justify-center text-white shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-left leading-tight hidden lg:block">
              <div className="text-red-100 text-[10px]">Tư vấn mua hàng</div>
              <div className="font-bold text-white text-xs">024.7106.9999</div>
            </div>
          </a>

          {/* Cart */}
          <Link
            href="/gio-hang"
            className="flex items-center gap-1.5 sm:gap-2 text-white hover:text-red-100 text-xs font-semibold px-2 sm:px-2.5 py-1.5 rounded-md hover:bg-white/10 transition-colors"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 text-white" />
              <span className="absolute -top-1.5 -right-2 bg-amber-400 text-gray-900 text-[10px] font-black px-1.5 py-0.2 rounded-full">
                {cartCount}
              </span>
            </div>
            <span className="hidden sm:inline">Giỏ hàng</span>
          </Link>

          {/* Auth Button */}
          <div className="flex items-center gap-2 border-l border-white/25 pl-2.5 sm:pl-3.5">
            {currentUser ? (
              <div className="flex items-center gap-1.5 sm:gap-2 text-xs">
                {currentUser.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-900 text-white font-medium rounded-md hover:bg-black transition-colors"
                    title="Vào trang quản trị"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Quản trị</span>
                  </Link>
                )}
                {currentUser.role !== "ADMIN" && (
                  <Link
                    href="/don-hang"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-white/15 hover:bg-white/25 text-white rounded-md font-medium transition-colors"
                    title="Xem đơn hàng của tôi"
                  >
                    <Package className="w-3.5 h-3.5 text-white" />
                    <span className="hidden sm:inline">Đơn hàng</span>
                  </Link>
                )}
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-white/20 rounded-md text-white font-semibold">
                  <UserIcon className="w-3.5 h-3.5 text-white shrink-0" />
                  <span className="max-w-[80px] sm:max-w-[120px] truncate">{currentUser.fullName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-white/80 hover:text-white hover:bg-white/15 rounded-md transition-colors cursor-pointer"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/dang-nhap"
                  className="flex items-center gap-1.5 text-xs font-semibold px-2.5 sm:px-3 py-1.5 text-white border border-white/40 rounded-md hover:bg-white/10 transition-colors"
                >
                  <UserIcon className="w-3.5 h-3.5 text-white" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/dang-ky"
                  className="text-xs font-bold px-2.5 sm:px-3 py-1.5 bg-white text-[#ce181e] rounded-md hover:bg-gray-100 transition-colors shadow-xs hidden sm:inline-block"
                >
                  Đăng ký
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

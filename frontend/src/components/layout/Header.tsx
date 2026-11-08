"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Search, Phone, ShoppingCart, User as UserIcon, LogOut, Shield } from "lucide-react";

interface CurrentUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

export default function Header() {
  const [searchTerm, setSearchTerm] = useState("");
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const router = useRouter();

  useEffect(() => {
    // Check if user is currently logged in
    fetch("/api/users/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data) {
          setCurrentUser(data.data);
        } else {
          setCurrentUser(null);
        }
      })
      .catch(() => setCurrentUser(null));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/laptop?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      window.location.href = "/";
    } catch {
      window.location.href = "/";
    }
  };

  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-6">
        {/* Logo */}
        <Link href="/" className="flex flex-col shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="text-2xl font-black tracking-tight text-[#ce181e]">
              Laptop88
            </span>
          </div>
          <span className="text-[11px] font-medium text-gray-500 uppercase tracking-wider">
            Laptop chất - Giá thật
          </span>
        </Link>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex-1 max-w-xl">
          <div className="relative flex items-center">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Bạn cần tìm Laptop, PC hay phụ kiện gì?"
              className="w-full h-10 pl-3.5 pr-10 text-sm bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600"
            />
            <button
              type="submit"
              className="absolute right-0 top-0 bottom-0 px-3 flex items-center justify-center text-gray-500 hover:text-red-600"
              title="Tìm kiếm"
            >
              <Search className="w-4 h-4" />
            </button>
          </div>
        </form>

        {/* Hotline, Cart & Auth */}
        <div className="flex items-center gap-6 shrink-0">
          {/* Hotline */}
          <a
            href="tel:02471069999"
            className="flex items-center gap-2.5 text-gray-800 hover:text-red-600"
          >
            <div className="w-8 h-8 rounded-md bg-red-50 flex items-center justify-center text-red-600">
              <Phone className="w-4 h-4" />
            </div>
            <div className="text-left text-xs leading-tight">
              <div className="text-gray-500">Tư vấn mua hàng</div>
              <div className="font-bold text-gray-900">024.7106.9999</div>
            </div>
          </a>

          {/* Cart */}
          <Link
            href="/gio-hang"
            className="flex items-center gap-2 text-gray-800 hover:text-red-600 text-xs font-semibold px-2 py-1.5 rounded-md hover:bg-gray-50"
          >
            <div className="relative">
              <ShoppingCart className="w-5 h-5 text-gray-700" />
              <span className="absolute -top-1.5 -right-2 bg-red-600 text-white text-[10px] font-bold px-1 rounded-full">
                0
              </span>
            </div>
            <span>Giỏ hàng</span>
          </Link>

          {/* Auth Button */}
          <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
            {currentUser ? (
              <div className="flex items-center gap-2 text-xs">
                {currentUser.role === "ADMIN" && (
                  <Link
                    href="/admin"
                    className="flex items-center gap-1 px-2.5 py-1.5 bg-gray-900 text-white font-medium rounded-md hover:bg-gray-800"
                    title="Vào trang quản trị"
                  >
                    <Shield className="w-3.5 h-3.5 text-amber-400" />
                    <span>Quản trị</span>
                  </Link>
                )}
                <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-gray-100 rounded-md text-gray-800 font-semibold">
                  <UserIcon className="w-3.5 h-3.5 text-gray-500" />
                  <span className="max-w-[120px] truncate">{currentUser.fullName}</span>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <Link
                  href="/dang-nhap"
                  className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 text-gray-700 border border-gray-300 rounded-md hover:border-gray-400 hover:bg-gray-50"
                >
                  <UserIcon className="w-3.5 h-3.5 text-gray-500" />
                  <span>Đăng nhập</span>
                </Link>
                <Link
                  href="/dang-ky"
                  className="text-xs font-semibold px-3 py-1.5 bg-red-600 text-white rounded-md hover:bg-red-700"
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

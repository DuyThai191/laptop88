"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Tag,
  Shield,
  Bell,
  LogOut,
  BarChart3,
  FolderTree,
} from "lucide-react";

const NAV_ITEMS = [
  { label: "Tổng quan", href: "/admin", icon: LayoutDashboard },
  { label: "Báo cáo thống kê", href: "/admin/thong-ke", icon: BarChart3 },
  { label: "Quản lý sản phẩm", href: "/admin/san-pham", icon: Package },
  { label: "Quản lý danh mục", href: "/admin/danh-muc", icon: FolderTree },
  { label: "Quản lý đơn hàng", href: "/admin/don-hang", icon: ShoppingBag },
  { label: "Quản lý người dùng", href: "/admin/nguoi-dung", icon: Users },
  { label: "Chương trình khuyến mãi", href: "/admin/khuyen-mai", icon: Tag },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore
    } finally {
      localStorage.removeItem("access_token");
      localStorage.removeItem("user");
      sessionStorage.clear();
      window.dispatchEvent(new Event("cart-updated"));
      window.location.replace("/dang-nhap");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-gray-900 text-gray-300 flex flex-col justify-between shrink-0 border-r border-gray-800">
        <div>
          {/* Logo & Brand */}
          <div className="h-16 flex items-center gap-2.5 px-5 border-b border-gray-800">
            <div className="w-8 h-8 rounded bg-red-600 text-white flex items-center justify-center font-black text-sm">
              88
            </div>
            <div>
              <div className="font-bold text-white text-sm tracking-tight leading-none">
                Laptop88 Admin
              </div>
              <div className="text-[10px] text-gray-400 mt-1">Hệ thống quản trị</div>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="p-3 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-xs font-semibold transition-colors ${
                    isActive
                      ? "bg-red-600 text-white shadow-xs"
                      : "text-gray-400 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Logout Only (Tuyệt đối không có nút về trang bán hàng) */}
        <div className="p-4 border-t border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-red-600/20 text-red-400 border border-red-500/30 flex items-center justify-center text-xs font-bold">
                A
              </div>
              <div className="text-left text-[11px] leading-tight">
                <div className="font-bold text-white">Quản trị viên</div>
                <div className="text-gray-500">admin@laptop88.vn</div>
              </div>
            </div>
            <button
              onClick={handleLogout}
              title="Đăng xuất khỏi hệ thống quản trị"
              className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-gray-200 px-6 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Shield className="w-4 h-4 text-red-600" />
            <span>Khu vực quản trị nghiệp vụ bán lẻ Laptop88 (Dành riêng cho Quản trị viên)</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-green-50 text-green-700 rounded text-xs font-semibold border border-green-200">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Hệ thống hoạt động bình thường</span>
            </div>
            <button
              onClick={handleLogout}
              className="text-xs text-gray-500 hover:text-red-600 font-semibold cursor-pointer flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Đăng xuất</span>
            </button>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-6 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}

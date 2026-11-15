import Link from "next/link";
import { Menu } from "lucide-react";

export default function Subnav() {
  return (
    <div className="bg-white border-b border-gray-200 text-sm font-medium">
      <div className="max-w-7xl mx-auto px-4 flex items-center">
        {/* Category Trigger Button */}
        <div className="w-[240px] shrink-0 border-r border-gray-200">
          <div className="flex items-center gap-2 py-2.5 px-3 bg-red-600 text-white font-semibold rounded-t-md cursor-pointer hover:bg-red-700 select-none">
            <Menu className="w-4 h-4" />
            <span className="text-xs uppercase tracking-wider">Danh mục sản phẩm</span>
          </div>
        </div>

        {/* Subnav links */}
        <nav className="flex items-center gap-6 pl-6 text-xs text-gray-700">
          <Link
            href="/laptop"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Tất cả Laptop
          </Link>
          <Link
            href="/laptop?category=102"
            className="py-2.5 hover:text-red-600 transition-colors font-medium"
          >
            Laptop Gaming
          </Link>
          <Link
            href="/laptop?category=103"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Laptop Văn phòng
          </Link>
          <Link
            href="/laptop?category=104"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Laptop Đồ họa
          </Link>
          <Link
            href="/laptop?category=105"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Laptop Mỏng nhẹ
          </Link>
          <Link
            href="/so-sanh"
            className="py-2.5 hover:text-red-600 transition-colors text-red-600 font-semibold"
          >
            So sánh Laptop
          </Link>
          <Link
            href="/tin-tuc"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Tin tức công nghệ
          </Link>
          <Link
            href="/ho-tro-mua-hang"
            className="py-2.5 hover:text-red-600 transition-colors"
          >
            Hỗ trợ mua hàng
          </Link>
        </nav>
      </div>
    </div>
  );
}

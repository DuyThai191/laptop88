import Link from "next/link";
import { Newspaper, ShieldCheck, Wrench, MapPin, HelpCircle } from "lucide-react";

export default function Topbar() {
  return (
    <div className="bg-[#f8f9fa] border-b border-gray-200 text-xs text-gray-600">
      <div className="max-w-7xl mx-auto px-4 h-8 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <span className="font-medium text-gray-800">
            Laptop88 – Hệ thống bán lẻ Laptop, máy tính chính hãng
          </span>
        </div>

        <nav className="flex items-center space-x-5">
          <Link
            href="/tin-tuc"
            className="flex items-center gap-1 hover:text-red-600"
          >
            <Newspaper className="w-3.5 h-3.5 text-gray-500" />
            <span>Tin tức công nghệ</span>
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href="/ho-tro-mua-hang"
            className="flex items-center gap-1 hover:text-red-600"
          >
            <HelpCircle className="w-3.5 h-3.5 text-gray-500" />
            <span>Hỗ trợ mua hàng</span>
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href="/tra-cuu-bao-hanh"
            className="flex items-center gap-1 hover:text-red-600"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-gray-500" />
            <span>Tra cứu bảo hành</span>
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href="/dat-lich-sua-chua"
            className="flex items-center gap-1 hover:text-red-600"
          >
            <Wrench className="w-3.5 h-3.5 text-gray-500" />
            <span>Đặt lịch sửa chữa</span>
          </Link>
          <span className="text-gray-300">|</span>
          <Link
            href="/he-thong-cua-hang"
            className="flex items-center gap-1 hover:text-red-600"
          >
            <MapPin className="w-3.5 h-3.5 text-gray-500" />
            <span>Hệ thống cửa hàng</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

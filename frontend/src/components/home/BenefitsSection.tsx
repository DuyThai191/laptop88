import Link from "next/link";
import { ShieldCheck, Wrench, Headphones, ArrowRight } from "lucide-react";

export default function BenefitsSection() {
  return (
    <section className="py-5">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <h2 className="text-lg font-bold text-gray-900 tracking-tight mb-3.5">
          Laptop88 đồng hành cùng bạn
        </h2>

        {/* 3 Service Benefit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* Card 1: Tra cứu bảo hành */}
          <div className="bg-white border border-gray-200 rounded-md p-4 flex flex-col justify-between hover:border-gray-300">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <ShieldCheck className="w-5 h-5 text-gray-700" />
                <h3 className="text-sm font-bold text-gray-900">Tra cứu bảo hành</h3>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Kiểm tra thông tin thời hạn và tiến độ bảo hành của thiết bị theo số serial hoặc số điện thoại.
              </p>
            </div>
            <div className="pt-3 mt-2 border-t border-gray-100">
              <Link
                href="/tra-cuu-bao-hanh"
                className="text-xs font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
              >
                <span>Tra cứu</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Card 2: Đặt lịch sửa chữa */}
          <div className="bg-white border border-gray-200 rounded-md p-4 flex flex-col justify-between hover:border-gray-300">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Wrench className="w-5 h-5 text-gray-700" />
                <h3 className="text-sm font-bold text-gray-900">Đặt lịch sửa chữa</h3>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Gửi nhu cầu kiểm tra, vệ sinh máy, sửa chữa hoặc nâng cấp RAM/SSD nhanh chóng tại hệ thống Bệnh Viện Công Nghệ 88.
              </p>
            </div>
            <div className="pt-3 mt-2 border-t border-gray-100">
              <Link
                href="/dat-lich-sua-chua"
                className="text-xs font-semibold text-gray-800 hover:text-red-600 inline-flex items-center gap-1"
              >
                <span>Đặt lịch</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Card 3: Tư vấn chọn laptop */}
          <div className="bg-white border border-gray-200 rounded-md p-4 flex flex-col justify-between hover:border-gray-300">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Headphones className="w-5 h-5 text-gray-700" />
                <h3 className="text-sm font-bold text-gray-900">Tư vấn chọn laptop</h3>
              </div>
              <p className="text-xs text-gray-600 leading-relaxed">
                Trao đổi trực tiếp nhu cầu học tập, làm việc và ngân sách với đội ngũ chuyên viên Laptop88.
              </p>
            </div>
            <div className="pt-3 mt-2 border-t border-gray-100">
              <a
                href="tel:02471069999"
                className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1"
              >
                <span>024.7106.9999</span>
                <ArrowRight className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

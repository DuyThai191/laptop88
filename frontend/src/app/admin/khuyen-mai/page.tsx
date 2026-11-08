"use client";

import { useState } from "react";
import { Tag, Calendar, Plus, CheckCircle2, Clock } from "lucide-react";

interface PromotionItem {
  id: number;
  name: string;
  discountPercent: number;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "UPCOMING" | "EXPIRED";
  productsCount: number;
}

const INITIAL_PROMOTIONS: PromotionItem[] = [
  {
    id: 1,
    name: "Back to School 2026 - Giảm giá sinh viên",
    discountPercent: 10,
    startDate: "01/08/2026",
    endDate: "30/11/2026",
    status: "ACTIVE",
    productsCount: 12,
  },
  {
    id: 2,
    name: "Tuần lễ Gaming Lenovo LOQ & Acer Nitro",
    discountPercent: 8,
    startDate: "01/11/2026",
    endDate: "15/11/2026",
    status: "ACTIVE",
    productsCount: 4,
  },
  {
    id: 3,
    name: "Black Friday Siêu Giảm Giá",
    discountPercent: 15,
    startDate: "25/11/2026",
    endDate: "30/11/2026",
    status: "UPCOMING",
    productsCount: 20,
  },
];

export default function AdminPromotionsPage() {
  const [promotions] = useState<PromotionItem[]>(INITIAL_PROMOTIONS);

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Quản lý chương trình khuyến mãi
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Tạo và cấu hình các chiến dịch giảm giá tự động theo phần trăm cho sản phẩm (AD-05)
          </p>
        </div>

        <button
          onClick={() => alert("Tính năng thêm chiến dịch khuyến mãi mới!")}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-md text-xs font-semibold"
        >
          <Plus className="w-4 h-4" />
          <span>Tạo khuyến mãi</span>
        </button>
      </div>

      {/* Promotions Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Tên chương trình</th>
                <th className="py-3 px-4">Mức giảm</th>
                <th className="py-3 px-4">Sản phẩm áp dụng</th>
                <th className="py-3 px-4">Thời gian áp dụng</th>
                <th className="py-3 px-4">Trạng thái</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {promotions.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50/80">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-red-600 shrink-0" />
                      <span className="font-bold text-gray-900">{item.name}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-xs font-black bg-red-50 text-red-600 border border-red-200">
                      -{item.discountPercent}%
                    </span>
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-800">
                    {item.productsCount} sản phẩm
                  </td>
                  <td className="py-3 px-4 text-gray-600">
                    <div className="flex items-center gap-1 text-[11px]">
                      <Calendar className="w-3.5 h-3.5 text-gray-400" />
                      <span>{item.startDate} — {item.endDate}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    {item.status === "ACTIVE" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-green-50 text-green-700 border border-green-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Đang diễn ra
                      </span>
                    )}
                    {item.status === "UPCOMING" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        <Clock className="w-3 h-3" />
                        Sắp diễn ra
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

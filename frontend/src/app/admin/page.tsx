import Link from "next/link";
import {
  TrendingUp,
  ShoppingBag,
  Package,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Truck,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

const STATS = [
  {
    label: "Doanh thu hôm nay",
    value: 59970000,
    change: "+15.4%",
    icon: TrendingUp,
    color: "text-green-600 bg-green-50 border-green-200",
  },
  {
    label: "Đơn hàng mới",
    value: "6 đơn",
    subtext: "2 đơn chờ xác nhận",
    icon: ShoppingBag,
    color: "text-blue-600 bg-blue-50 border-blue-200",
  },
  {
    label: "Sản phẩm kinh doanh",
    value: "28 model",
    subtext: "7 dòng chủ lực",
    icon: Package,
    color: "text-purple-600 bg-purple-50 border-purple-200",
  },
  {
    label: "Cảnh báo tồn kho",
    value: "2 máy",
    subtext: "Dưới mức an toàn",
    icon: AlertTriangle,
    color: "text-amber-600 bg-amber-50 border-amber-200",
  },
];

const RECENT_ORDERS = [
  {
    code: "L88-20261107-1042",
    customer: "Nguyễn Văn Tuấn",
    phone: "0912345678",
    product: "Lenovo LOQ 15IRH11E",
    total: 25990000,
    status: "PENDING",
    payment: "COD",
    time: "10 phút trước",
  },
  {
    code: "L88-20261107-1039",
    customer: "Trần Thị Mai",
    phone: "0987654321",
    product: "Dell 15 DC15250 53158LK",
    total: 16990000,
    status: "CONFIRMED",
    payment: "VNPAY",
    time: "45 phút trước",
  },
  {
    code: "L88-20261107-1015",
    customer: "Lê Hoàng Long",
    phone: "0903123456",
    product: "HP 15-FD2050WM",
    total: 16990000,
    status: "SHIPPING",
    payment: "COD",
    time: "2 giờ trước",
  },
];

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          Bảng điều khiển quản trị
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Tổng quan số liệu kinh doanh, đơn đặt hàng và trạng thái kho Laptop88
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STATS.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="bg-white border border-gray-200 rounded-md p-4 flex items-center justify-between"
            >
              <div>
                <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
                <div className="text-xl font-bold text-gray-900 mt-1">
                  {typeof stat.value === "number" ? formatPrice(stat.value) : stat.value}
                </div>
                <div className="text-[11px] text-gray-500 mt-0.5">
                  {stat.change && (
                    <span className="text-green-600 font-bold mr-1">{stat.change}</span>
                  )}
                  {stat.subtext}
                </div>
              </div>
              <div
                className={`w-10 h-10 rounded-md border flex items-center justify-center shrink-0 ${stat.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Orders Section */}
      <div className="bg-white border border-gray-200 rounded-md">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-gray-900">Đơn hàng mới nhất</h2>
            <p className="text-xs text-gray-500">Khách đặt qua storefront và VNPay</p>
          </div>
          <Link
            href="/admin/don-hang"
            className="text-xs font-semibold text-red-600 hover:text-red-700 inline-flex items-center gap-1"
          >
            <span>Xem tất cả đơn</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Mã đơn hàng</th>
                <th className="py-3 px-4">Khách hàng</th>
                <th className="py-3 px-4">Sản phẩm</th>
                <th className="py-3 px-4">Tổng tiền</th>
                <th className="py-3 px-4">Thanh toán</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thời gian</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {RECENT_ORDERS.map((order) => (
                <tr key={order.code} className="hover:bg-gray-50/80">
                  <td className="py-3 px-4 font-mono font-bold text-gray-900">
                    {order.code}
                  </td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-900">{order.customer}</div>
                    <div className="text-[11px] text-gray-400">{order.phone}</div>
                  </td>
                  <td className="py-3 px-4 max-w-[200px] truncate">
                    {order.product}
                  </td>
                  <td className="py-3 px-4 font-bold text-red-600">
                    {formatPrice(order.total)}
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-gray-100 text-gray-700">
                      {order.payment}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    {order.status === "PENDING" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        Chờ duyệt
                      </span>
                    )}
                    {order.status === "CONFIRMED" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Đã xác nhận
                      </span>
                    )}
                    {order.status === "SHIPPING" && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                        <Truck className="w-3 h-3" />
                        Đang giao
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-right text-gray-400 text-[11px]">
                    {order.time}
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

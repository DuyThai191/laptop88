"use client";

import { useState, useEffect } from "react";
import {
  BarChart3,
  Calendar,
  Download,
  AlertCircle,
  FileSpreadsheet,
  TrendingUp,
  ShoppingBag,
  PackageCheck,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { formatPrice } from "@/lib/utils";

interface StatisticRow {
  timeLabel: string;
  dateKey: string;
  orderCount: number;
  itemsSold: number;
  revenue: number;
}

interface StatisticData {
  type: string;
  startDate: string;
  endDate: string;
  totalOrders: number;
  totalItemsSold: number;
  totalRevenue: number;
  details: StatisticRow[];
}

export default function AdminStatisticsPage() {
  const [statType, setStatType] = useState<"date" | "month">("date");

  // Thiết lập mặc định khoảng thời gian 30 ngày gần nhất
  const todayStr = new Date().toISOString().split("T")[0];
  const thirtyDaysAgoStr = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];

  const [startDate, setStartDate] = useState(thirtyDaysAgoStr);
  const [endDate, setEndDate] = useState(todayStr);

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [stats, setStats] = useState<StatisticData | null>(null);
  const [hasQueried, setHasQueried] = useState(false);

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    fetchStatistics(statType, startDate, endDate);
  }, []);

  const fetchStatistics = async (type: string, start: string, end: string) => {
    if (new Date(start) > new Date(end)) {
      setErrorMsg("Khoảng thời gian không hợp lệ. Ngày bắt đầu không thể lớn hơn ngày kết thúc.");
      setStats(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setAuthError("");

    try {
      const res = await fetch(
        `/api/admin/orders/statistics?type=${type}&startDate=${start}&endDate=${end}`,
        {
          headers: getAuthHeaders(),
          credentials: "include",
        }
      );

      if (res.status === 401 || res.status === 403) {
        setAuthError(
          "Bạn chưa đăng nhập với tài khoản Quản trị viên (admin@laptop88.vn) để truy xuất dữ liệu doanh thu."
        );
        setStats(null);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data) {
          if (data.data.totalOrders === 0 && (!data.data.details || data.data.details.length === 0)) {
            setErrorMsg("Không có dữ liệu đơn hàng hoàn tất trong khoảng thời gian này.");
            setStats(null);
          } else {
            setStats(data.data);
          }
        } else {
          setErrorMsg(data?.message || "Không thể tải dữ liệu thống kê.");
          setStats(null);
        }
      } else {
        setErrorMsg("Máy chủ báo lỗi khi tính toán số liệu thống kê.");
        setStats(null);
      }
    } catch {
      setErrorMsg("Không thể kết nối đến máy chủ Backend Spring Boot (cổng 8080).");
      setStats(null);
    } finally {
      setLoading(false);
      setHasQueried(true);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchStatistics(statType, startDate, endDate);
  };

  // Xuất file CSV (Tải trực tiếp từ Backend API hoặc sinh file UTF-8 BOM chuẩn)
  const handleExportCSV = async () => {
    if (!stats || !stats.details || stats.details.length === 0) {
      alert("Không có dữ liệu để xuất file!");
      return;
    }

    try {
      // Ưu tiên tải từ API backend /export-csv
      const exportRes = await fetch(
        `/api/admin/orders/statistics/export-csv?type=${statType}&startDate=${startDate}&endDate=${endDate}`,
        {
          headers: getAuthHeaders(),
          credentials: "include",
        }
      );

      if (exportRes.ok) {
        const blob = await exportRes.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        const filename = `bao_cao_doanh_thu_${startDate}_${endDate}.csv`;
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        return;
      }
    } catch {
      // Fallback xuất client nếu backend có trục trặc mạng
    }

    // Fallback Client CSV (đồng bộ định dạng với backend: ';', UTF-8 BOM, CRLF)
    try {
      const formatTextCell = (raw: string | null | undefined) => {
        let value = raw ?? "";
        if (value.length > 0 && ["=", "+", "-", "@"].includes(value[0])) {
          value = `'${value}`;
        }
        if (/[;"\r\n]/.test(value)) {
          return `"${value.replace(/"/g, '""')}"`;
        }
        return value;
      };
      const formatIntCell = (val: number) => String(Math.trunc(Number(val) || 0));

      const isMonth = stats.type === "month" || statType === "month";
      const headerTitle = isMonth ? "Tháng" : "Ngày";
      const lines: string[] = [
        [
          formatTextCell(headerTitle),
          formatTextCell("Số đơn hàng"),
          formatTextCell("Số sản phẩm bán"),
          formatTextCell("Doanh thu (VNĐ)"),
        ].join(";"),
      ];

      stats.details.forEach((row) => {
        const dateValue = row.dateKey && row.dateKey.trim() !== "" ? row.dateKey : row.timeLabel;
        lines.push(
          [
            formatTextCell(dateValue),
            formatIntCell(row.orderCount),
            formatIntCell(row.itemsSold),
            formatIntCell(row.revenue),
          ].join(";")
        );
      });

      lines.push(
        [
          formatTextCell("Tổng cộng"),
          formatIntCell(stats.totalOrders),
          formatIntCell(stats.totalItemsSold),
          formatIntCell(stats.totalRevenue),
        ].join(";")
      );

      const csvContent = "\uFEFF" + lines.join("\r\n") + "\r\n";

      const blob = new Blob([csvContent], { type: "text/csv; charset=UTF-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      const filename = `bao_cao_thong_ke_${startDate}_${endDate}.csv`;
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch {
      alert("Không thể xuất file, vui lòng thử lại");
    }
  };

  const maxRevenue = stats
    ? Math.max(...stats.details.map((d) => d.revenue), 1)
    : 1;

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-gray-900 tracking-tight flex items-center gap-2">
          <BarChart3 className="w-6 h-6 text-red-600" />
          <span>Báo cáo thống kê doanh thu thực tế</span>
        </h1>

        <button
          onClick={() => fetchStatistics(statType, startDate, endDate)}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-red-600" : ""}`} />
          <span>Tải lại</span>
        </button>
      </div>

      {/* Auth Warning if not logged in as Admin */}
      {authError && (
        <div className="p-3.5 rounded-md bg-amber-50 border border-amber-200 flex items-start gap-2.5 text-xs text-amber-800">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 leading-relaxed">
            <span className="font-bold">Cảnh báo quyền quản trị: </span>
            {authError}
          </div>
        </div>
      )}

      {/* Form Chọn thời gian và Tiêu chí */}
      <div className="bg-white border border-gray-200 rounded-lg p-5 shadow-2xs">
        <h2 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-4 pb-2 border-b border-gray-100 flex items-center gap-1.5">
          <Calendar className="w-4 h-4 text-red-600" />
          <span>Tiêu chí lọc thống kê</span>
        </h2>

        <form onSubmit={handleSearch} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* Kiểu thống kê: Theo ngày / Theo tháng */}
            <div className="md:col-span-4">
              <label className="block text-xs font-semibold text-gray-700 mb-2">
                Kiểu thống kê
              </label>
              <div className="flex items-center gap-5 h-10 px-3 bg-gray-50 border border-gray-300 rounded-md">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-800 cursor-pointer">
                  <input
                    type="radio"
                    name="statType"
                    value="date"
                    checked={statType === "date"}
                    onChange={() => setStatType("date")}
                    className="text-red-600 focus:ring-red-500 h-3.5 w-3.5"
                  />
                  <span>Theo ngày</span>
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-gray-800 cursor-pointer">
                  <input
                    type="radio"
                    name="statType"
                    value="month"
                    checked={statType === "month"}
                    onChange={() => setStatType("month")}
                    className="text-red-600 focus:ring-red-500 h-3.5 w-3.5"
                  />
                  <span>Theo tháng</span>
                </label>
              </div>
            </div>

            {/* Từ ngày */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Từ ngày
              </label>
              <input
                type="date"
                required
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600"
              />
            </div>

            {/* Đến ngày */}
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                Đến ngày
              </label>
              <input
                type="date"
                required
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-white border border-gray-300 rounded-md focus:outline-none focus:border-red-600"
              />
            </div>

            {/* Nút Xem thống kê */}
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 bg-red-600 hover:bg-red-700 disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center transition-colors cursor-pointer"
              >
                {loading ? "Đang tính..." : "Xem thống kê"}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Thông báo lỗi nếu có */}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-md flex items-start gap-2.5 text-xs">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold">Thông báo:</div>
            <div>{errorMsg}</div>
          </div>
        </div>
      )}

      {/* Kết quả thống kê */}
      {stats && (
        <div className="space-y-6">
          {/* Header kết quả + Nút Xuất CSV */}
          <div className="bg-white border border-gray-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
            <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">
              Kết quả thống kê doanh thu ({stats.startDate} — {stats.endDate})
            </h2>

            <button
              type="button"
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-md shadow-xs transition-colors cursor-pointer self-start sm:self-auto"
            >
              <Download className="w-4 h-4" />
              <span>Xuất file CSV (Excel)</span>
            </button>
          </div>

          {/* 3 Thẻ chỉ số tổng quan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-xs text-gray-500 font-medium">Tổng số đơn hàng</div>
                <div className="text-2xl font-black text-blue-600 mt-1 leading-tight">
                  {stats.totalOrders} đơn
                </div>
              </div>
              <div className="w-10 h-10 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-xs text-gray-500 font-medium">Tổng số sản phẩm bán</div>
                <div className="text-2xl font-black text-purple-600 mt-1 leading-tight">
                  {stats.totalItemsSold} sản phẩm
                </div>
              </div>
              <div className="w-10 h-10 rounded-md bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                <PackageCheck className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white border border-gray-200 rounded-lg p-4 flex items-center justify-between shadow-2xs">
              <div>
                <div className="text-xs text-gray-500 font-medium">Tổng doanh thu</div>
                <div className="text-2xl font-black text-red-600 mt-1 leading-tight">
                  {formatPrice(stats.totalRevenue)}
                </div>
              </div>
              <div className="w-10 h-10 rounded-md bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Chi tiết 2 cột: Bảng thống kê bên trái & Biểu đồ doanh thu bên phải */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Cột 1: Bảng thống kê */}
            <div className="lg:col-span-6 bg-white border border-gray-200 rounded-lg p-4 shadow-2xs">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider mb-3 pb-2 border-b border-gray-100 flex items-center gap-1.5">
                <FileSpreadsheet className="w-4 h-4 text-red-600" />
                <span>Bảng thống kê chi tiết</span>
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-bold border-b border-gray-200">
                      <th className="p-2.5 border border-gray-200">
                        {statType === "month" ? "Tháng" : "Ngày"}
                      </th>
                      <th className="p-2.5 border border-gray-200 text-center">Số đơn</th>
                      <th className="p-2.5 border border-gray-200 text-center">Đã bán</th>
                      <th className="p-2.5 border border-gray-200 text-right">Doanh thu</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {stats.details.map((row, i) => (
                      <tr key={i} className="hover:bg-gray-50/80">
                        <td className="p-2.5 border border-gray-200 font-medium text-gray-900">
                          {row.timeLabel}
                        </td>
                        <td className="p-2.5 border border-gray-200 text-center font-semibold text-gray-700">
                          {row.orderCount}
                        </td>
                        <td className="p-2.5 border border-gray-200 text-center text-gray-700">
                          {row.itemsSold}
                        </td>
                        <td className="p-2.5 border border-gray-200 text-right font-bold text-gray-900">
                          {formatPrice(row.revenue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-red-50/60 font-black text-gray-900 border-t-2 border-red-400">
                      <td className="p-2.5 border border-gray-200">Tổng cộng</td>
                      <td className="p-2.5 border border-gray-200 text-center text-blue-600">
                        {stats.totalOrders}
                      </td>
                      <td className="p-2.5 border border-gray-200 text-center text-purple-600">
                        {stats.totalItemsSold}
                      </td>
                      <td className="p-2.5 border border-gray-200 text-right text-red-600">
                        {formatPrice(stats.totalRevenue)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>

            {/* Cột 2: Biểu đồ doanh thu */}
            <div className="lg:col-span-6 bg-white border border-gray-200 rounded-lg p-4 shadow-2xs flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
                  <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-1.5">
                    <BarChart3 className="w-4 h-4 text-red-600" />
                    <span>Biểu đồ doanh thu {statType === "month" ? "theo tháng" : "theo ngày"}</span>
                  </h3>
                  <span className="text-[10px] text-gray-400 font-medium">Đơn vị: Triệu VNĐ</span>
                </div>

                {/* SVG Bar Chart with Horizontal Guidelines and Custom Scroll */}
                <div
                  className={`relative border-b border-l border-gray-200 bg-gray-50/50 rounded p-2 ${
                    stats.details.length <= 6 ? "overflow-x-visible" : "overflow-x-auto"
                  }`}
                >
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none p-3 pb-8 opacity-25">
                    <div className="border-b border-dashed border-gray-400 w-full" />
                    <div className="border-b border-dashed border-gray-400 w-full" />
                    <div className="border-b border-dashed border-gray-400 w-full" />
                  </div>

                  <div
                    className={`h-64 flex items-end pt-6 pb-2 px-2 relative z-1 ${
                      stats.details.length <= 6
                        ? "w-full justify-center gap-10 sm:gap-14"
                        : "min-w-[340px] justify-between gap-2"
                    }`}
                  >
                    {stats.details.map((item, index) => {
                      const millionVal = item.revenue / 1_000_000;
                      const formattedMillion =
                        item.revenue === 0
                          ? "0"
                          : millionVal < 0.05
                          ? "<0.1"
                          : Number(millionVal.toFixed(1)).toString();

                      const barHeightPercent = maxRevenue > 0
                        ? Math.max(item.revenue > 0 ? 8 : 2, Math.round((item.revenue / maxRevenue) * 85))
                        : 2;

                      const isMonthMode = stats.type === "month" || statType === "month";
                      const xAxisLabel = isMonthMode
                        ? item.timeLabel
                        : item.timeLabel.length >= 5
                        ? item.timeLabel.slice(0, 5)
                        : item.timeLabel;

                      const tooltipText = `${item.timeLabel}: ${formatPrice(item.revenue)} (${item.orderCount} đơn)`;

                      return (
                        <div
                          key={index}
                          title={tooltipText}
                          className={`flex flex-col items-center justify-end h-full group relative ${
                            stats.details.length <= 6
                              ? "w-14 sm:w-16 shrink-0"
                              : "flex-1 min-w-[32px] max-w-[52px]"
                          }`}
                        >
                          {/* Hover Tooltip */}
                          <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] py-1 px-2 rounded whitespace-nowrap pointer-events-none z-20 shadow-lg">
                            <span className="font-bold text-amber-300">{item.timeLabel}</span>: {formatPrice(item.revenue)} ({item.orderCount} đơn)
                          </div>

                          {/* Top value in millions */}
                          <span
                            className={`text-[10px] font-bold mb-1 whitespace-nowrap ${
                              item.revenue > 0 ? "text-red-600" : "text-gray-400"
                            }`}
                          >
                            {formattedMillion}
                          </span>

                          {/* Bar with Brand Gradient & Hover Glow */}
                          <div
                            style={{ height: `${barHeightPercent}%` }}
                            className={`w-full rounded-t transition-all duration-200 shadow-2xs ${
                              item.revenue > 0
                                ? "bg-gradient-to-t from-red-600 to-amber-500 hover:from-red-700 hover:to-amber-600 border border-red-500"
                                : "bg-gray-200 border border-gray-300"
                            }`}
                          />

                          {/* X-axis label */}
                          <span
                            className={`text-[10px] font-semibold text-gray-600 mt-2 text-center whitespace-nowrap ${
                              isMonthMode ? "" : "truncate w-full"
                            }`}
                          >
                            {xAxisLabel}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Note / Disclaimer */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600" />
                  <span>Dữ liệu được đối soát tự động từ CSDL MySQL Laptop88</span>
                </div>
                <span>Cập nhật trực tiếp</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

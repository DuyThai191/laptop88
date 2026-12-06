"use client";

import { useState, useEffect } from "react";
import { Lock, Unlock, UserCheck, Shield, Search, RefreshCw, AlertCircle } from "lucide-react";

interface UserItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: "ADMIN" | "CUSTOMER";
  status: "ACTIVE" | "LOCKED";
  createdAt: string;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [search, setSearch] = useState("");

  const getAuthHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
    return {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setAuthError("");
    try {
      const res = await fetch("/api/admin/users?size=100", {
        headers: getAuthHeaders(),
        credentials: "include",
      });

      if (res.status === 401 || res.status === 403) {
        setAuthError(
          "Bạn chưa đăng nhập với tài khoản Quản trị viên (admin@laptop88.vn) hoặc phiên đăng nhập đã hết hạn."
        );
        setLoading(false);
        return;
      }

      if (res.ok) {
        const data = await res.json();
        if (data?.success && data?.data?.items) {
          const mapped: UserItem[] = data.data.items.map((u: any) => ({
            id: u.id,
            fullName: u.fullName || "Chưa cập nhật",
            email: u.email,
            phone: u.phone || "---",
            role: u.role || "CUSTOMER",
            status: u.status || "ACTIVE",
            createdAt: u.createdAt
              ? new Date(u.createdAt).toLocaleDateString("vi-VN")
              : "Hôm nay",
          }));
          setUsers(mapped);
        } else {
          setUsers([]);
        }
      }
    } catch {
      // lỗi mạng
    } finally {
      setLoading(false);
    }
  };

  const toggleLock = async (id: number) => {
    const targetUser = users.find((u) => u.id === id);
    if (!targetUser) return;

    if (targetUser.role === "ADMIN") {
      alert("Không thể khóa tài khoản Quản trị viên tối cao!");
      return;
    }

    const newStatus = targetUser.status === "ACTIVE" ? "LOCKED" : "ACTIVE";

    // Optimistic update
    setUsers((prev) =>
      prev.map((u) => (u.id === id ? { ...u, status: newStatus } : u))
    );

    try {
      const res = await fetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        headers: getAuthHeaders(),
        credentials: "include",
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        // Revert nếu lỗi
        setUsers((prev) =>
          prev.map((u) => (u.id === id ? { ...u, status: targetUser.status } : u))
        );
        alert("Lỗi: Không thể cập nhật trạng thái người dùng. Vui lòng kiểm tra quyền Admin.");
      }
    } catch {
      setUsers((prev) =>
        prev.map((u) => (u.id === id ? { ...u, status: targetUser.status } : u))
      );
      alert("Lỗi kết nối máy chủ khi cập nhật trạng thái tài khoản.");
    }
  };

  const keyword = search.trim().toLowerCase();
  const filtered = users.filter(
    (u) =>
      !keyword ||
      u.fullName.toLowerCase().includes(keyword) ||
      u.email.toLowerCase().includes(keyword) ||
      u.phone.includes(keyword)
  );

  return (
    <div className="space-y-6">
      {/* Title & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900 tracking-tight">
            Quản lý người dùng hệ thống
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Danh sách khách hàng và quản trị viên thực tế trong CSDL MySQL, kiểm soát trạng thái hoạt động tài khoản
          </p>
        </div>

        <button
          onClick={fetchUsers}
          disabled={loading}
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-gray-300 hover:bg-gray-50 text-gray-700 rounded-md text-xs font-semibold cursor-pointer transition-colors self-start sm:self-auto"
          title="Tải lại từ CSDL"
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

      {/* Filter / Search Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            name="search"
            maxLength={100}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="text-xs text-gray-500 flex items-center gap-3">
          <span>
            Tổng số: <strong className="text-gray-900">{filtered.length}</strong> người dùng
          </span>
          <span className="text-gray-300">|</span>
          <span>
            Hoạt động:{" "}
            <strong className="text-green-600">
              {filtered.filter((u) => u.status === "ACTIVE").length}
            </strong>
          </span>
          <span className="text-gray-300">|</span>
          <span>
            Đã khóa:{" "}
            <strong className="text-red-600">
              {filtered.filter((u) => u.status === "LOCKED").length}
            </strong>
          </span>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-200">
              <tr>
                <th className="py-3 px-4">Họ và tên</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Số điện thoại</th>
                <th className="py-3 px-4">Vai trò</th>
                <th className="py-3 px-4">Ngày tham gia</th>
                <th className="py-3 px-4">Trạng thái</th>
                <th className="py-3 px-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    {loading ? "Đang tải dữ liệu người dùng từ CSDL..." : "Không tìm thấy người dùng nào"}
                  </td>
                </tr>
              ) : (
                filtered.map((user) => {
                  const isLocked = user.status === "LOCKED";
                  const isAdmin = user.role === "ADMIN";

                  return (
                    <tr
                      key={user.id}
                      className={`hover:bg-gray-50/70 transition-colors ${
                        isLocked ? "bg-red-50/20" : ""
                      }`}
                    >
                      <td className="py-3 px-4">
                        <div className="font-semibold text-gray-900 flex items-center gap-1.5">
                          <span>{user.fullName}</span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-gray-600">{user.email}</td>

                      <td className="py-3 px-4 text-gray-600 font-mono">
                        {user.phone}
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${
                            isAdmin
                              ? "bg-gray-900 text-white"
                              : "bg-blue-50 text-blue-700 border border-blue-200"
                          }`}
                        >
                          {isAdmin ? (
                            <>
                              <Shield className="w-3 h-3 text-amber-400" />
                              <span>Quản trị viên</span>
                            </>
                          ) : (
                            <>
                              <UserCheck className="w-3 h-3 text-blue-600" />
                              <span>Khách hàng</span>
                            </>
                          )}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-gray-500">{user.createdAt}</td>

                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold border ${
                            isLocked
                              ? "bg-red-50 text-red-700 border-red-200"
                              : "bg-green-50 text-green-700 border-green-200"
                          }`}
                        >
                          {isLocked ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Đã khóa</span>
                            </>
                          ) : (
                            <>
                              <Unlock className="w-3 h-3" />
                              <span>Hoạt động</span>
                            </>
                          )}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => toggleLock(user.id)}
                          disabled={isAdmin}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded text-xs font-semibold transition-colors ${
                            isAdmin
                              ? "opacity-30 cursor-not-allowed text-gray-400"
                              : isLocked
                              ? "bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 cursor-pointer"
                              : "bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 cursor-pointer"
                          }`}
                          title={
                            isAdmin
                              ? "Không thể khóa Admin"
                              : isLocked
                              ? "Mở khóa tài khoản"
                              : "Khóa tài khoản"
                          }
                        >
                          {isLocked ? (
                            <>
                              <Unlock className="w-3 h-3" />
                              <span>Mở khóa</span>
                            </>
                          ) : (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Khóa</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

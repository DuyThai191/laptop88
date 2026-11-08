"use client";

import { useState, useEffect } from "react";
import { Lock, Unlock, UserCheck, Shield, Search } from "lucide-react";

interface UserItem {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: "ADMIN" | "CUSTOMER";
  status: "ACTIVE" | "LOCKED";
  createdAt: string;
}

const INITIAL_USERS: UserItem[] = [
  {
    id: 1,
    fullName: "Quản Trị Viên Laptop88",
    email: "admin@laptop88.vn",
    phone: "02471069999",
    role: "ADMIN",
    status: "ACTIVE",
    createdAt: "01/11/2026",
  },
  {
    id: 2,
    fullName: "Khách Hàng Mẫu",
    email: "khachhang@gmail.com",
    phone: "0987654321",
    role: "CUSTOMER",
    status: "ACTIVE",
    createdAt: "02/11/2026",
  },
];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserItem[]>(INITIAL_USERS);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("/api/admin/users?size=50")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.success && data?.data?.items?.length > 0) {
          const mapped: UserItem[] = data.data.items.map((u: any) => ({
            id: u.id,
            fullName: u.fullName,
            email: u.email,
            phone: u.phone || "---",
            role: u.role || "CUSTOMER",
            status: u.status || "ACTIVE",
            createdAt: u.createdAt ? new Date(u.createdAt).toLocaleDateString("vi-VN") : "Hôm nay",
          }));
          setUsers(mapped);
        }
      })
      .catch(() => {});
  }, []);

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
      await fetch(`/api/admin/users/${id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
    } catch {
      // ignore
    }
  };

  const filtered = users.filter(
    (u) =>
      u.fullName.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      u.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-bold text-gray-900 tracking-tight">
          Quản lý người dùng
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Danh sách khách hàng và quản trị viên, kiểm soát trạng thái hoạt động tài khoản
        </p>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white border border-gray-200 rounded-md p-3 flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo họ tên, email hoặc số điện thoại..."
            className="w-full h-9 pl-9 pr-3 text-xs bg-gray-50 border border-gray-300 rounded-md focus:bg-white focus:outline-none focus:border-red-600"
          />
          <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
        </div>

        <div className="text-xs text-gray-500">
          Tổng số: <span className="font-bold text-gray-900">{filtered.length}</span> người dùng
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white border border-gray-200 rounded-md overflow-hidden">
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
              {filtered.map((user) => {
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
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

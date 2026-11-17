"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, ArrowRight, AlertCircle } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.data?.token) {
          localStorage.setItem("access_token", data.data.token);
          if (data.data?.user) {
            localStorage.setItem("user", JSON.stringify(data.data.user));
          }
        }
        if (data.data?.user?.role === "ADMIN") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/";
        }
      } else {
        setErrorMessage(data?.error?.message || "Tài khoản hoặc mật khẩu không chính xác.");
      }
    } catch {
      setErrorMessage("Không thể kết nối đến máy chủ. Vui lòng kiểm tra backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white border border-gray-200 rounded-md p-6 shadow-xs">
        <div className="text-center mb-6">
          <h1 className="text-xl font-black text-gray-900 tracking-tight">
            Đăng nhập tài khoản
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Đăng nhập để theo dõi đơn hàng và quản lý tài khoản
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Email đăng ký <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="email"
                required
                suppressHydrationWarning
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@gmail.com"
                className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
              />
              <Mail className="w-4 h-4 text-gray-400 absolute left-2.5" />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-semibold text-gray-700">
                Mật khẩu <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] text-gray-400">
                (admin: admin@laptop88.vn / 12345678)
              </span>
            </div>
            <div className="relative flex items-center">
              <input
                type="password"
                required
                suppressHydrationWarning
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
              />
              <Lock className="w-4 h-4 text-gray-400 absolute left-2.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            suppressHydrationWarning
            className="w-full h-10 bg-[#ce181e] hover:bg-[#b01318] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{loading ? "Đang đăng nhập..." : "Đăng nhập"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
          Chưa có tài khoản Laptop88?{" "}
          <Link href="/dang-ky" className="font-bold text-[#ce181e] hover:underline">
            Đăng ký ngay
          </Link>
        </div>
      </div>
    </div>
  );
}

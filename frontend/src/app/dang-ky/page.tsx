"use client";

import { useState } from "react";
import Link from "next/link";
import { Lock, Mail, User, Phone, ArrowRight, AlertCircle, CheckCircle2 } from "lucide-react";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMessage("Đăng ký thành công! Đang chuyển hướng...");
        setTimeout(() => {
          window.location.href = "/";
        }, 1200);
      } else {
        setErrorMessage(data?.error?.message || "Đăng ký không thành công. Vui lòng thử lại.");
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
            Đăng ký tài khoản mới
          </h1>
          <p className="text-xs text-gray-500 mt-1">
            Trở thành thành viên của Laptop88 để nhận nhiều ưu đãi đặc quyền
          </p>
        </div>

        {errorMessage && (
          <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 rounded-md bg-green-50 border border-green-200 flex items-start gap-2 text-xs text-green-700">
            <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Họ và tên <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                required
                suppressHydrationWarning
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nguyễn Văn A"
                className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
              />
              <User className="w-4 h-4 text-gray-400 absolute left-2.5" />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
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
            <label className="block font-semibold text-gray-700 mb-1">
              Số điện thoại <span className="text-red-500">*</span>
            </label>
            <div className="relative flex items-center">
              <input
                type="tel"
                required
                suppressHydrationWarning
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0987654321"
                className="w-full h-9 pl-9 pr-3 border border-gray-300 rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-red-600"
              />
              <Phone className="w-4 h-4 text-gray-400 absolute left-2.5" />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Mật khẩu <span className="text-red-500">*</span> (tối thiểu 8 ký tự)
            </label>
            <div className="relative flex items-center">
              <input
                type="password"
                required
                minLength={8}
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
            className="w-full h-10 mt-2 bg-[#ce181e] hover:bg-[#b01318] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>{loading ? "Đang tạo tài khoản..." : "Đăng ký thành viên"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-gray-100 text-center text-xs text-gray-600">
          Đã có tài khoản?{" "}
          <Link href="/dang-nhap" className="font-bold text-[#ce181e] hover:underline">
            Đăng nhập
          </Link>
        </div>
      </div>
    </div>
  );
}

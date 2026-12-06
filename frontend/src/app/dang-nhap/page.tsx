"use client";

import { useState } from "react";
import Link from "next/link";
import { validateEmail, validatePassword, focusFirstError, clearFieldError, borderClass, FIELD_ERROR_CLASS, type FieldErrors } from "@/lib/validation";
import { Lock, Mail, ArrowRight, AlertCircle, ShieldCheck, RefreshCw, Gift, Truck, Laptop } from "lucide-react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const next: FieldErrors = {};
    const emailErr = validateEmail(cleanEmail);
    if (emailErr) next.email = emailErr;
    if (!password.trim()) next.password = "Mật khẩu không được để trống.";
    else {
      const pErr = validatePassword(password, 1);
      if (pErr) next.password = pErr;
    }
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setErrorMessage("");
      focusFirstError(next, ["email", "password"]);
      return;
    }
    setLoading(true);
    setErrorMessage("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: cleanEmail, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        if (data.data?.token) {
          localStorage.setItem("access_token", data.data.token);
          if (data.data?.user) {
            localStorage.setItem("user", JSON.stringify(data.data.user));
          }
        }
        const params = new URLSearchParams(window.location.search);
        const redirectParam = params.get("redirect");
        const isSafeRedirect =
          redirectParam &&
          redirectParam.startsWith("/") &&
          !redirectParam.startsWith("//") &&
          !redirectParam.startsWith("/dang-nhap");

        if (isSafeRedirect) {
          window.location.replace(redirectParam);
        } else if (data.data?.user?.role === "ADMIN") {
          window.location.replace("/admin");
        } else {
          window.location.replace("/");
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

  const handleQuickFill = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setErrorMessage("");
    setErrors({});
  };

  return (
    <div className="min-h-[calc(100vh-160px)] bg-gray-50 flex items-center justify-center px-4 py-10">
      <div className="max-w-4xl w-full bg-white border border-gray-200 rounded-xl shadow-lg overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Cột trái: Giới thiệu thương hiệu & Đặc quyền thành viên */}
        <div className="md:col-span-5 bg-gradient-to-br from-[#ce181e] via-[#b51419] to-[#8f0d11] p-8 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <Link href="/" className="inline-flex items-center gap-2 mb-6 group">
              <div className="w-9 h-9 rounded-lg bg-white/15 backdrop-blur-xs flex items-center justify-center border border-white/20">
                <Laptop className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white block leading-none">LAPTOP88</span>
                <span className="text-[10px] text-red-200 uppercase tracking-widest block font-medium">Chính hãng & Uy tín</span>
              </div>
            </Link>

            <h2 className="text-lg font-bold mb-2 leading-snug">
              Chào mừng bạn đến với Hệ thống Laptop88
            </h2>
            <p className="text-xs text-red-100/90 leading-relaxed mb-6">
              Đăng nhập tài khoản để quản lý đơn hàng, lưu sản phẩm yêu thích và nhận ngàn đặc quyền ưu đãi dành riêng cho thành viên.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">100% Chính hãng</div>
                  <div className="text-[11px] text-red-200">Đầy đủ hóa đơn VAT & tem bảo hành</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <RefreshCw className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Đổi mới trong 15 ngày</div>
                  <div className="text-[11px] text-red-200">Yên tâm tuyệt đối khi máy phát sinh lỗi</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Gift className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Vệ sinh máy miễn phí trọn đời</div>
                  <div className="text-[11px] text-red-200">Bảo dưỡng và cài đặt phần mềm tận tâm</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Truck className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Giao hàng toàn quốc</div>
                  <div className="text-[11px] text-red-200">Nhận hàng kiểm tra thanh toán (COD)</div>
                </div>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-6 mt-6 border-t border-white/15 text-[11px] text-red-200 flex items-center justify-between">
            <span>Hotline hỗ trợ: <strong className="text-white">024.7106.9999</strong></span>
            <span>laptop88.vn</span>
          </div>

          {/* Decorative Circles */}
          <div className="absolute -bottom-16 -right-16 w-52 h-52 bg-white/5 rounded-full pointer-events-none" />
          <div className="absolute top-10 -right-10 w-32 h-32 bg-white/5 rounded-full pointer-events-none" />
        </div>

        {/* Cột phải: Form Đăng nhập với Tabs */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Tiêu đề trang Đăng nhập */}
            <div className="border-b border-gray-200 pb-3 mb-6">
              <h1 className="text-xl font-black text-gray-900 tracking-tight">
                Đăng nhập tài khoản
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Nhập email và mật khẩu của bạn để truy cập hệ thống
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form noValidate onSubmit={handleLogin} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Email đăng ký <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="email"
                    name="email"
                    id="email"
                    suppressHydrationWarning
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); clearFieldError(setErrors, "email"); }}
                    placeholder="example@gmail.com"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.email, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <Mail className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.email && <p className={FIELD_ERROR_CLASS}>{errors.email}</p>}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-semibold text-gray-700">
                    Mật khẩu <span className="text-red-500">*</span>
                  </label>
                  <Link href="/quen-mat-khau" className="text-[11px] text-[#ce181e] hover:underline">
                    Quên mật khẩu?
                  </Link>
                </div>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    name="password"
                    id="password"
                    suppressHydrationWarning
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); clearFieldError(setErrors, "password"); }}
                    placeholder="Nhập mật khẩu"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.password, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.password && <p className={FIELD_ERROR_CLASS}>{errors.password}</p>}
              </div>

              <button
                type="submit"
                disabled={loading}
                suppressHydrationWarning
                className="w-full h-11 bg-[#ce181e] hover:bg-[#b01318] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs mt-2"
              >
                <span>{loading ? "Đang đăng nhập..." : "Đăng nhập ngay"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* Tài khoản test nhanh tiện lợi */}
            <div className="mt-5 p-3 bg-amber-50/70 border border-amber-200 rounded-md text-[11px] text-amber-900">
              <span className="font-bold block mb-1">Tài khoản thử nghiệm nhanh:</span>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickFill("admin@laptop88.vn", "12345678")}
                  className="px-2 py-1 bg-white border border-amber-300 rounded hover:bg-amber-100 font-medium cursor-pointer"
                >
                  Admin (admin@laptop88.vn)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill("customer@laptop88.vn", "12345678")}
                  className="px-2 py-1 bg-white border border-amber-300 rounded hover:bg-amber-100 font-medium cursor-pointer"
                >
                  Khách hàng mẫu (customer@laptop88.vn)
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickFill("khachhang@gmail.com", "12345678")}
                  className="px-2 py-1 bg-white border border-amber-300 rounded hover:bg-amber-100 font-medium cursor-pointer"
                >
                  Khách hàng (khachhang@gmail.com)
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-gray-100 text-center text-xs text-gray-600">
            Bạn chưa có tài khoản?{" "}
            <Link href="/dang-ky" className="font-bold text-[#ce181e] hover:underline">
              Đăng ký tài khoản mới tại đây
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

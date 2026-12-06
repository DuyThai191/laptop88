"use client";

import { useState } from "react";
import Link from "next/link";
import { validateFullName, validatePhone, validateEmail, validatePassword, validateConfirmPassword, focusFirstError, clearFieldError, borderClass, FIELD_ERROR_CLASS, digitsOnly, type FieldErrors } from "@/lib/validation";
import { Lock, Mail, User, Phone, ArrowRight, AlertCircle, CheckCircle2, ShieldCheck, RefreshCw, Gift, Truck, Laptop } from "lucide-react";

export default function RegisterPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = fullName.trim().replace(/\s+/g, " ");
    const cleanEmail = email.trim();
    const cleanPhone = phone.trim();
    const next: FieldErrors = {};
    const nameErr = validateFullName(cleanName);
    if (nameErr) next.fullName = nameErr;
    const emailErr = validateEmail(cleanEmail);
    if (emailErr) next.email = emailErr;
    const phoneErr = validatePhone(cleanPhone);
    if (phoneErr) next.phone = phoneErr;
    let passErr = validatePassword(password);
    if (!passErr && !password.trim()) passErr = "Mật khẩu không được chỉ chứa khoảng trắng.";
    if (passErr) next.password = passErr;
    const confirmErr = validateConfirmPassword(password, confirmPassword);
    if (confirmErr) next.confirmPassword = confirmErr;
    setErrors(next);
    if (Object.keys(next).length > 0) {
      setErrorMessage("");
      setSuccessMessage("");
      focusFirstError(next, ["fullName", "email", "phone", "password", "confirmPassword"]);
      return;
    }
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: cleanName, email: cleanEmail, phone: cleanPhone, password }),
      });

      const data = await res.json();

      if (res.ok && data.success) {
        setSuccessMessage("Đăng ký tài khoản thành công! Đang chuyển hướng đến trang đăng nhập...");
        setTimeout(() => {
          window.location.href = "/dang-nhap";
        }, 1500);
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
              Trở thành thành viên của Laptop88
            </h2>
            <p className="text-xs text-red-100/90 leading-relaxed mb-6">
              Tạo tài khoản miễn phí để nhận ngay voucher giảm giá, tích điểm thành viên khi mua laptop và phụ kiện.
            </p>

            <div className="space-y-3.5 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Bảo hành chính hãng 12 - 24 tháng</div>
                  <div className="text-[11px] text-red-200">Cam kết máy mới nguyên seal, chính hãng</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <RefreshCw className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Bảo hành 1 đổi 1 trong 15 ngày</div>
                  <div className="text-[11px] text-red-200">Không mất phí phát sinh nếu lỗi nhà sản xuất</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Gift className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Quà tặng sinh nhật thành viên</div>
                  <div className="text-[11px] text-red-200">Voucher sinh nhật và ưu đãi nâng cấp phụ kiện</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Truck className="w-3.5 h-3.5 text-white" />
                </div>
                <div>
                  <div className="font-semibold text-white">Theo dõi đơn hàng dễ dàng</div>
                  <div className="text-[11px] text-red-200">Cập nhật lộ trình giao hàng trực tuyến</div>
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

        {/* Cột phải: Form Đăng ký với Tabs */}
        <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between">
          <div>
            {/* Tiêu đề trang Đăng ký */}
            <div className="border-b border-gray-200 pb-3 mb-6">
              <h1 className="text-xl font-black text-gray-900 tracking-tight">
                Đăng ký tài khoản mới
              </h1>
              <p className="text-xs text-gray-500 mt-1">
                Tạo tài khoản thành viên để nhận ngàn ưu đãi từ Laptop88
              </p>
            </div>

            {errorMessage && (
              <div className="mb-4 p-3 rounded-md bg-red-50 border border-red-200 flex items-start gap-2 text-xs text-red-700 animate-in fade-in">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="mb-4 p-3 rounded-md bg-green-50 border border-green-200 flex items-start gap-2 text-xs text-green-700 animate-in fade-in">
                <CheckCircle2 className="w-4 h-4 text-green-600 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            <form noValidate onSubmit={handleRegister} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Họ và tên <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="text"
                    name="fullName"
                    id="fullName"
                    suppressHydrationWarning
                    value={fullName}
                    onChange={(e) => { setFullName(e.target.value); clearFieldError(setErrors, "fullName"); }}
                    placeholder="Nguyễn Văn A"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.fullName, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <User className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.fullName && <p className={FIELD_ERROR_CLASS}>{errors.fullName}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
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
                <label className="block font-semibold text-gray-700 mb-1">
                  Số điện thoại <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="tel"
                    name="phone"
                    id="phone"
                    inputMode="numeric"
                    maxLength={10}
                    suppressHydrationWarning
                    value={phone}
                    onChange={(e) => { setPhone(digitsOnly(e.target.value)); clearFieldError(setErrors, "phone"); }}
                    placeholder="0987654321"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.phone, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <Phone className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.phone && <p className={FIELD_ERROR_CLASS}>{errors.phone}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Mật khẩu <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    name="password"
                    id="password"
                    suppressHydrationWarning
                    value={password}
                    onChange={(e) => { setPassword(e.target.value); clearFieldError(setErrors, "password"); clearFieldError(setErrors, "confirmPassword"); }}
                    placeholder="Tối thiểu 6 ký tự"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.password, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.password && <p className={FIELD_ERROR_CLASS}>{errors.password}</p>}
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">
                  Nhập lại mật khẩu <span className="text-red-500">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    type="password"
                    name="confirmPassword"
                    id="confirmPassword"
                    suppressHydrationWarning
                    value={confirmPassword}
                    onChange={(e) => { setConfirmPassword(e.target.value); clearFieldError(setErrors, "confirmPassword"); }}
                    placeholder="Nhập lại mật khẩu"
                    className={`w-full h-10 pl-9 pr-3 border ${borderClass(!!errors.confirmPassword, "border-gray-300")} rounded-md bg-gray-50 focus:bg-white focus:outline-none focus:border-[#ce181e] text-gray-800 transition-colors`}
                  />
                  <Lock className="w-4 h-4 text-gray-400 absolute left-2.5" />
                </div>
                {errors.confirmPassword && <p className={FIELD_ERROR_CLASS}>{errors.confirmPassword}</p>}
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  suppressHydrationWarning
                  className="w-full h-11 bg-[#ce181e] hover:bg-[#b01318] disabled:opacity-50 text-white font-bold text-xs uppercase tracking-wider rounded-md flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                >
                  <span>{loading ? "Đang tạo tài khoản..." : "Đăng ký thành viên"}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </form>
          </div>

          <div className="pt-6 mt-6 border-t border-gray-100 text-center text-xs text-gray-600">
            Bạn đã có tài khoản Laptop88?{" "}
            <Link href="/dang-nhap" className="font-bold text-[#ce181e] hover:underline">
              Đăng nhập tại đây
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

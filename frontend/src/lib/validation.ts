/**
 * Tiện ích validate dữ liệu đầu vào dùng chung cho các form.
 * Mỗi hàm nhận giá trị thô, tự trim và trả về chuỗi lỗi tiếng Việt (hoặc "" nếu hợp lệ).
 */

export type FieldErrors = Record<string, string>;

export const PHONE_REGEX = /^0(3|5|7|8|9)[0-9]{8}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Chỉ chữ cái (có dấu tiếng Việt) và khoảng trắng
export const NAME_REGEX = /^[\p{L}]+(?:\s+[\p{L}]+)*$/u;

export const PHONE_ERROR =
  "Số điện thoại không hợp lệ (gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09).";

/** Class dùng chung cho thông báo lỗi dưới ô nhập. */
export const FIELD_ERROR_CLASS = "text-red-600 text-xs mt-1";

/** Trả về class viền: đỏ nếu có lỗi, ngược lại dùng class mặc định. */
export function borderClass(hasError: boolean, normal = "border-gray-200"): string {
  return hasError ? "border-red-500" : normal;
}

export function validateFullName(raw: string, label = "Họ tên"): string {
  const value = (raw ?? "").trim();
  if (!value) return `${label} không được để trống.`;
  if (value.length < 2 || value.length > 100) return `${label} phải từ 2 đến 100 ký tự.`;
  if (!NAME_REGEX.test(value)) return `${label} chỉ được chứa chữ cái và khoảng trắng.`;
  return "";
}

export function validatePhone(raw: string): string {
  const value = (raw ?? "").trim();
  if (!value) return "Số điện thoại không được để trống.";
  if (!PHONE_REGEX.test(value)) return PHONE_ERROR;
  return "";
}

export function validateEmail(raw: string): string {
  const value = (raw ?? "").trim();
  if (!value) return "Email không được để trống.";
  if (value.length > 150 || !EMAIL_REGEX.test(value)) return "Email không đúng định dạng.";
  return "";
}

export function validateAddress(raw: string, min = 5): string {
  const value = (raw ?? "").trim();
  if (!value) return "Địa chỉ không được để trống.";
  if (value.length < min) return `Địa chỉ phải có ít nhất ${min} ký tự.`;
  if (value.length > 255) return "Địa chỉ không được vượt quá 255 ký tự.";
  return "";
}

export function validatePassword(raw: string, min = 6): string {
  const value = raw ?? "";
  if (!value) return "Mật khẩu không được để trống.";
  if (value.length < min) return `Mật khẩu phải có ít nhất ${min} ký tự.`;
  return "";
}

export function validateConfirmPassword(password: string, confirm: string): string {
  if (!confirm) return "Vui lòng nhập lại mật khẩu xác nhận.";
  if (password !== confirm) return "Mật khẩu xác nhận không khớp.";
  return "";
}

/** Tên chung (sản phẩm, danh mục, khuyến mãi...): không rỗng sau khi trim. */
export function validateRequiredText(raw: string, label: string, max = 255): string {
  const value = (raw ?? "").trim();
  if (!value) return `${label} không được để trống.`;
  if (value.length > max) return `${label} không được vượt quá ${max} ký tự.`;
  return "";
}

/** Số nguyên không âm / dương; chấp nhận chuỗi nhập từ ô input. */
export function validateInteger(
  raw: string | number,
  label: string,
  opts: { min?: number; max?: number } = {}
): string {
  const text = String(raw ?? "").trim();
  if (text === "") return `${label} không được để trống.`;
  if (!/^-?\d+$/.test(text)) return `${label} phải là số nguyên hợp lệ.`;
  const n = Number(text);
  if (opts.min !== undefined && n < opts.min) {
    return opts.min === 0 ? `${label} không được âm.` : `${label} phải lớn hơn hoặc bằng ${opts.min}.`;
  }
  if (opts.max !== undefined && n > opts.max) return `${label} không được vượt quá ${opts.max}.`;
  return "";
}

/** Kiểm tra khoảng ngày (định dạng yyyy-MM-dd hoặc datetime-local): kết thúc không nhỏ hơn bắt đầu. */
export function validateDateRange(start: string, end: string): string {
  if (!start) return "Vui lòng chọn ngày bắt đầu.";
  if (!end) return "Vui lòng chọn ngày kết thúc.";
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (Number.isNaN(s) || Number.isNaN(e)) return "Ngày không hợp lệ.";
  if (e < s) return "Ngày kết thúc không được nhỏ hơn ngày bắt đầu.";
  return "";
}

/** Chỉ giữ lại chữ số (dùng cho onChange của ô SĐT / số lượng). */
export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

/** Chặn các phím e, E, +, -, . trong ô input type="number". */
export function blockNonDigitKeys(e: React.KeyboardEvent<HTMLInputElement>) {
  if (["e", "E", "+", "-", ".", ","].includes(e.key)) e.preventDefault();
}

/**
 * Focus vào ô lỗi đầu tiên theo thứ tự `order`.
 * Ô nhập cần có thuộc tính name (hoặc id) trùng với key lỗi.
 */
export function focusFirstError(errors: FieldErrors, order: string[], root?: ParentNode | null) {
  const scope: ParentNode = root ?? document;
  for (const key of order) {
    if (!errors[key]) continue;
    const el = scope.querySelector<HTMLElement>(`[name="${key}"], #${key}`);
    if (el) {
      el.focus();
      el.scrollIntoView?.({ block: "center", behavior: "smooth" });
      return;
    }
  }
}

/** Xóa lỗi của một ô (dùng khi người dùng gõ lại). */
export function clearFieldError(
  setErrors: React.Dispatch<React.SetStateAction<FieldErrors>>,
  key: string
) {
  setErrors((prev) => {
    if (!prev[key]) return prev;
    const next = { ...prev };
    delete next[key];
    return next;
  });
}

/** Loại bỏ các lỗi rỗng khỏi object kết quả validate. */
export function compactErrors(errors: FieldErrors): FieldErrors {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v));
}

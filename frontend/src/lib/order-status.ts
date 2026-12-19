export type OrderStatusCode =
  | "Chờ thanh toán"
  | "Chờ xác nhận"
  | "Đã thanh toán"
  | "Đã xác nhận"
  | "Đang giao"
  | "Hoàn tất"
  | "Đã hủy";

export type OrderFilterTabId = "ALL" | OrderStatusCode;

export interface OrderFilterTab {
  id: OrderFilterTabId;
  label: string;
}

export const ORDER_FILTER_TABS: OrderFilterTab[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "Chờ thanh toán", label: "Chờ thanh toán" },
  { id: "Chờ xác nhận", label: "Chờ xác nhận" },
  { id: "Đã thanh toán", label: "Đã thanh toán" },
  { id: "Đã xác nhận", label: "Đã xác nhận" },
  { id: "Đang giao", label: "Đang giao" },
  { id: "Hoàn tất", label: "Hoàn tất" },
  { id: "Đã hủy", label: "Đã hủy" },
];

export function isSepayPayment(paymentMethod?: string): boolean {
  return (paymentMethod || "").trim().toUpperCase() === "SEPAY";
}

export function formatPaymentMethodLabel(paymentMethod?: string): string {
  if (!paymentMethod) return "Chưa xác định";
  return isSepayPayment(paymentMethod) ? "SePay" : paymentMethod;
}

export function isPendingOrderStatus(status?: string): boolean {
  return status === "Chờ thanh toán" || status === "Chờ xác nhận";
}

export function isPaymentSuccessStatus(status?: string): boolean {
  return status === "Thành công";
}

export function isPaymentExpiredStatus(status?: string): boolean {
  return status === "Hết hạn";
}

export function getOrderStatusLabel(
  status: string,
  paymentMethod?: string
): string {
  if (
    status === "Chờ thanh toán" ||
    status === "Chờ xác nhận" ||
    status === "Đã thanh toán" ||
    status === "Đã xác nhận" ||
    status === "Đang giao" ||
    status === "Hoàn tất" ||
    status === "Đã hủy"
  ) {
    return status;
  }
  return isSepayPayment(paymentMethod) ? "Chờ thanh toán" : "Chờ xác nhận";
}

export function getOrderStatusBadgeColor(status: string): string {
  switch (status) {
    case "Chờ thanh toán":
    case "Chờ xác nhận":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Đã thanh toán":
    case "Đã xác nhận":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Đang giao":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "Hoàn tất":
      return "bg-green-50 text-green-700 border-green-200";
    case "Đã hủy":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export function getOrderStatusSelectOptions(
  paymentMethod?: string
): { value: OrderStatusCode; label: string }[] {
  const isSepay = isSepayPayment(paymentMethod);
  return [
    {
      value: isSepay ? "Chờ thanh toán" : "Chờ xác nhận",
      label: isSepay ? "Chờ thanh toán" : "Chờ xác nhận",
    },
    {
      value: isSepay ? "Đã thanh toán" : "Đã xác nhận",
      label: isSepay ? "Đã thanh toán" : "Đã xác nhận",
    },
    { value: "Đang giao", label: "Đang giao" },
    { value: "Hoàn tất", label: "Hoàn tất" },
    { value: "Đã hủy", label: "Đã hủy" },
  ];
}

export function matchesOrderFilterTab(
  order: { status: string; paymentMethod?: string },
  tabId: OrderFilterTabId
): boolean {
  if (tabId === "ALL") return true;
  return order.status === tabId;
}

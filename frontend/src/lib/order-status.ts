export type OrderStatusCode =
  | "PENDING"
  | "CONFIRMED"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED";

export type OrderFilterTabId =
  | "ALL"
  | "PENDING_SEPAY"
  | "PENDING_COD"
  | "CONFIRMED_SEPAY"
  | "CONFIRMED_COD"
  | "SHIPPING"
  | "COMPLETED"
  | "CANCELLED";

export interface OrderFilterTab {
  id: OrderFilterTabId;
  label: string;
}

export const ORDER_FILTER_TABS: OrderFilterTab[] = [
  { id: "ALL", label: "Tất cả" },
  { id: "PENDING_SEPAY", label: "Chờ thanh toán" },
  { id: "PENDING_COD", label: "Chờ xác nhận" },
  { id: "CONFIRMED_SEPAY", label: "Đã thanh toán" },
  { id: "CONFIRMED_COD", label: "Đã xác nhận" },
  { id: "SHIPPING", label: "Đang giao hàng" },
  { id: "COMPLETED", label: "Hoàn tất" },
  { id: "CANCELLED", label: "Đã hủy" },
];

export function isSepayPayment(paymentMethod?: string): boolean {
  return (paymentMethod || "").trim().toUpperCase() === "SEPAY";
}

export function formatPaymentMethodLabel(paymentMethod?: string): string {
  if (!paymentMethod) return "Chưa xác định";
  return isSepayPayment(paymentMethod) ? "SePay" : paymentMethod;
}

export function getOrderStatusLabel(
  status: string,
  paymentMethod?: string
): string {
  const isSepay = isSepayPayment(paymentMethod);
  switch (status) {
    case "PENDING":
      return isSepay ? "Chờ thanh toán" : "Chờ xác nhận";
    case "CONFIRMED":
      return isSepay ? "Đã thanh toán" : "Đã xác nhận";
    case "SHIPPING":
      return "Đang giao hàng";
    case "COMPLETED":
      return "Hoàn tất";
    case "CANCELLED":
      return "Đã hủy";
    default:
      return isSepay ? "Chờ thanh toán" : "Chờ xác nhận";
  }
}

export function getOrderStatusBadgeColor(status: string): string {
  switch (status) {
    case "PENDING":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "CONFIRMED":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "SHIPPING":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "COMPLETED":
      return "bg-green-50 text-green-700 border-green-200";
    case "CANCELLED":
      return "bg-gray-100 text-gray-600 border-gray-200";
    default:
      return "bg-amber-50 text-amber-700 border-amber-200";
  }
}

export function getOrderStatusSelectOptions(
  paymentMethod?: string
): { value: OrderStatusCode; label: string }[] {
  return [
    { value: "PENDING", label: getOrderStatusLabel("PENDING", paymentMethod) },
    {
      value: "CONFIRMED",
      label: getOrderStatusLabel("CONFIRMED", paymentMethod),
    },
    { value: "SHIPPING", label: "Đang giao hàng" },
    { value: "COMPLETED", label: "Hoàn tất" },
    { value: "CANCELLED", label: "Đã hủy" },
  ];
}

export function matchesOrderFilterTab(
  order: { status: string; paymentMethod?: string },
  tabId: OrderFilterTabId
): boolean {
  switch (tabId) {
    case "ALL":
      return true;
    case "PENDING_SEPAY":
      return order.status === "PENDING" && isSepayPayment(order.paymentMethod);
    case "PENDING_COD":
      return order.status === "PENDING" && !isSepayPayment(order.paymentMethod);
    case "CONFIRMED_SEPAY":
      return order.status === "CONFIRMED" && isSepayPayment(order.paymentMethod);
    case "CONFIRMED_COD":
      return (
        order.status === "CONFIRMED" && !isSepayPayment(order.paymentMethod)
      );
    default:
      return order.status === tabId;
  }
}

package vn.laptop88.order.dto;

import jakarta.validation.constraints.NotBlank;

public class CreateOrderRequest {

    @NotBlank(message = "Thông tin nhận hàng không được để trống")
    private String customerInfo;

    private String note;

    @NotBlank(message = "Phương thức thanh toán không được để trống")
    private String paymentMethod; // COD | VNPAY | SEPAY

    public CreateOrderRequest() {}

    public CreateOrderRequest(String customerInfo, String note, String paymentMethod) {
        this.customerInfo = customerInfo;
        this.note = note;
        this.paymentMethod = paymentMethod;
    }

    public String getCustomerInfo() {
        return customerInfo;
    }

    public void setCustomerInfo(String customerInfo) {
        this.customerInfo = customerInfo;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }
}

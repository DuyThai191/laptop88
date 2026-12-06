package vn.laptop88.order.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public class CreateOrderRequest {

    @NotBlank(message = "Thông tin nhận hàng không được để trống")
    @Size(max = 500, message = "Thông tin nhận hàng không được vượt quá 500 ký tự")
    @Pattern(regexp = "(?s)^.{2,100} - [0-9]{9,11} - .{5,}$", message = "Thông tin nhận hàng không hợp lệ (cần đủ họ tên, số điện thoại và địa chỉ tối thiểu 5 ký tự)")
    private String customerInfo;

    @Size(max = 500, message = "Ghi chú không được vượt quá 500 ký tự")
    private String note;

    @NotBlank(message = "Phương thức thanh toán không được để trống")
    @Pattern(regexp = "COD|VNPAY|SEPAY", message = "Phương thức thanh toán không hợp lệ")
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

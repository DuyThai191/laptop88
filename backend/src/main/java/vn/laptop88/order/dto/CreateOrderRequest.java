package vn.laptop88.order.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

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

    // Tùy chọn: danh sách sản phẩm mua ngay (không lấy từ và không xóa giỏ hàng)
    @Valid
    private List<BuyNowItem> items;

    public static class BuyNowItem {
        @NotNull(message = "Mã sản phẩm không được để trống")
        private Long productId;

        @NotNull(message = "Số lượng không được để trống")
        @Min(value = 1, message = "Số lượng phải lớn hơn hoặc bằng 1")
        private Integer quantity;

        @Size(max = 100, message = "Màu sắc không hợp lệ")
        private String color;

        public BuyNowItem() {}

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public String getColor() {
            return color;
        }

        public void setColor(String color) {
            this.color = color;
        }
    }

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

    public List<BuyNowItem> getItems() {
        return items;
    }

    public void setItems(List<BuyNowItem> items) {
        this.items = items;
    }
}

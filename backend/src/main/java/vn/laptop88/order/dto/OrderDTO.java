package vn.laptop88.order.dto;

import vn.laptop88.order.Order;
import vn.laptop88.order.OrderItem;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class OrderDTO {

    private Long id;
    private String code;
    private String hoTen;
    private String soDT;
    private String diaChi;
    private String note;
    private LocalDateTime orderDate;
    private BigDecimal totalAmount;
    private String status;
    private String paymentMethod;
    private String paymentStatus;
    private String latestPaymentStatus;
    private List<OrderItemDTO> items = new ArrayList<>();

    public OrderDTO() {}

    public static OrderDTO fromEntity(Order order) {
        if (order == null) return null;

        OrderDTO dto = new OrderDTO();
        dto.setId(order.getId());
        dto.setCode(order.getCode());
        dto.setHoTen(order.getHoTen());
        dto.setSoDT(order.getSoDT());
        dto.setDiaChi(order.getDiaChi());
        dto.setNote(order.getNote());
        dto.setOrderDate(order.getOrderDate());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setStatus(order.getStatus());

        if (order.getTransactions() != null && !order.getTransactions().isEmpty()) {
            var latestTxn = order.getTransactions().stream()
                    .max(java.util.Comparator.comparing(t -> t.getId() != null ? t.getId() : 0L))
                    .orElse(order.getTransactions().get(order.getTransactions().size() - 1));
            dto.setLatestPaymentStatus(latestTxn.getStatus());

            var txn = order.getTransactions().stream()
                    .filter(t -> vn.laptop88.payment.PaymentTransactionStatus.SUCCESS.getValue().equalsIgnoreCase(t.getStatus()))
                    .max(java.util.Comparator.comparing(t -> t.getId() != null ? t.getId() : 0L))
                    .orElse(latestTxn);
            if (txn.getPaymentMethod() != null) {
                dto.setPaymentMethod(txn.getPaymentMethod().getName());
            }
            dto.setPaymentStatus(txn.getStatus());
        }

        if (order.getItems() != null) {
            List<OrderItemDTO> itemDTOs = new ArrayList<>();
            for (OrderItem oi : order.getItems()) {
                OrderItemDTO itemDTO = new OrderItemDTO();
                vn.laptop88.catalog.Product product = oi.getProduct();
                itemDTO.setProductId(product != null ? product.getId() : null);
                itemDTO.setProductName(oi.getProductName());
                itemDTO.setQuantity(oi.getQuantity());
                itemDTO.setUnitPrice(oi.getUnitPrice());
                itemDTO.setTotalPrice(oi.getUnitPrice().multiply(BigDecimal.valueOf(oi.getQuantity())));
                if (oi.getColor() != null) {
                    itemDTO.setColorId(oi.getColor().getId());
                    itemDTO.setColorName(oi.getColor().getName());
                }
                if (product != null && !product.getImages().isEmpty()) {
                    itemDTO.setImageUrl(product.getImages().get(0).getUrl());
                }
                itemDTOs.add(itemDTO);
            }
            dto.setItems(itemDTOs);
        }

        return dto;
    }

    public static class OrderItemDTO {
        private Long productId;
        private String productName;
        private Integer quantity;
        private BigDecimal unitPrice;
        private BigDecimal totalPrice;
        private Long colorId;
        private String colorName;
        private String imageUrl;

        public OrderItemDTO() {}

        public Long getColorId() {
            return colorId;
        }

        public void setColorId(Long colorId) {
            this.colorId = colorId;
        }

        public Long getProductId() {
            return productId;
        }

        public void setProductId(Long productId) {
            this.productId = productId;
        }

        public String getProductName() {
            return productName;
        }

        public void setProductName(String productName) {
            this.productName = productName;
        }

        public Integer getQuantity() {
            return quantity;
        }

        public void setQuantity(Integer quantity) {
            this.quantity = quantity;
        }

        public BigDecimal getUnitPrice() {
            return unitPrice;
        }

        public void setUnitPrice(BigDecimal unitPrice) {
            this.unitPrice = unitPrice;
        }

        public BigDecimal getTotalPrice() {
            return totalPrice;
        }

        public void setTotalPrice(BigDecimal totalPrice) {
            this.totalPrice = totalPrice;
        }

        public String getColorName() {
            return colorName;
        }

        public void setColorName(String colorName) {
            this.colorName = colorName;
        }

        public String getImageUrl() {
            return imageUrl;
        }

        public void setImageUrl(String imageUrl) {
            this.imageUrl = imageUrl;
        }
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getHoTen() {
        return hoTen;
    }

    public void setHoTen(String hoTen) {
        this.hoTen = hoTen;
    }

    public String getSoDT() {
        return soDT;
    }

    public void setSoDT(String soDT) {
        this.soDT = soDT;
    }

    public String getDiaChi() {
        return diaChi;
    }

    public void setDiaChi(String diaChi) {
        this.diaChi = diaChi;
    }

    public String getNote() {
        return note;
    }

    public void setNote(String note) {
        this.note = note;
    }

    public LocalDateTime getOrderDate() {
        return orderDate;
    }

    public void setOrderDate(LocalDateTime orderDate) {
        this.orderDate = orderDate;
    }

    public BigDecimal getTotalAmount() {
        return totalAmount;
    }

    public void setTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getPaymentMethod() {
        return paymentMethod;
    }

    public void setPaymentMethod(String paymentMethod) {
        this.paymentMethod = paymentMethod;
    }

    public String getPaymentStatus() {
        return paymentStatus;
    }

    public void setPaymentStatus(String paymentStatus) {
        this.paymentStatus = paymentStatus;
    }

    public String getLatestPaymentStatus() {
        return latestPaymentStatus;
    }

    public void setLatestPaymentStatus(String latestPaymentStatus) {
        this.latestPaymentStatus = latestPaymentStatus;
    }

    public List<OrderItemDTO> getItems() {
        return items;
    }

    public void setItems(List<OrderItemDTO> items) {
        this.items = items;
    }
}

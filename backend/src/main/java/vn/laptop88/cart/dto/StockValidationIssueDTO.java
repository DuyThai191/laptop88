package vn.laptop88.cart.dto;

public class StockValidationIssueDTO {

    private Long productId;
    private Long colorId;
    private String productName;
    private int requestedQuantity;
    private int availableStock;
    private String reason;
    private String message;

    public StockValidationIssueDTO() {
    }

    public StockValidationIssueDTO(Long productId,
                                   String productName,
                                   int requestedQuantity,
                                   int availableStock,
                                   String reason,
                                   String message) {
        this(productId, null, productName, requestedQuantity, availableStock, reason, message);
    }

    public StockValidationIssueDTO(Long productId,
                                   Long colorId,
                                   String productName,
                                   int requestedQuantity,
                                   int availableStock,
                                   String reason,
                                   String message) {
        this.productId = productId;
        this.colorId = colorId;
        this.productName = productName;
        this.requestedQuantity = requestedQuantity;
        this.availableStock = availableStock;
        this.reason = reason;
        this.message = message;
    }

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public Long getColorId() {
        return colorId;
    }

    public void setColorId(Long colorId) {
        this.colorId = colorId;
    }

    public String getProductName() {
        return productName;
    }

    public void setProductName(String productName) {
        this.productName = productName;
    }

    public int getRequestedQuantity() {
        return requestedQuantity;
    }

    public void setRequestedQuantity(int requestedQuantity) {
        this.requestedQuantity = requestedQuantity;
    }

    public int getAvailableStock() {
        return availableStock;
    }

    public void setAvailableStock(int availableStock) {
        this.availableStock = availableStock;
    }

    public String getReason() {
        return reason;
    }

    public void setReason(String reason) {
        this.reason = reason;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}

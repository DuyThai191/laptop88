package vn.laptop88.catalog.dto;

import java.util.List;

public class ProductCompareResponseDTO {
    private String compareGroup;
    private String compareGroupLabel;
    private List<CompareProductDTO> products;
    private List<CompareSpecRowDTO> specRows;

    public ProductCompareResponseDTO() {
    }

    public ProductCompareResponseDTO(String compareGroup,
                                     String compareGroupLabel,
                                     List<CompareProductDTO> products,
                                     List<CompareSpecRowDTO> specRows) {
        this.compareGroup = compareGroup;
        this.compareGroupLabel = compareGroupLabel;
        this.products = products;
        this.specRows = specRows;
    }

    public String getCompareGroup() {
        return compareGroup;
    }

    public void setCompareGroup(String compareGroup) {
        this.compareGroup = compareGroup;
    }

    public String getCompareGroupLabel() {
        return compareGroupLabel;
    }

    public void setCompareGroupLabel(String compareGroupLabel) {
        this.compareGroupLabel = compareGroupLabel;
    }

    public List<CompareProductDTO> getProducts() {
        return products;
    }

    public void setProducts(List<CompareProductDTO> products) {
        this.products = products;
    }

    public List<CompareSpecRowDTO> getSpecRows() {
        return specRows;
    }

    public void setSpecRows(List<CompareSpecRowDTO> specRows) {
        this.specRows = specRows;
    }
}

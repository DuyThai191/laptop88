package vn.laptop88.catalog.dto;

import java.util.List;

public class CompareSpecRowDTO {
    private String name;
    private List<String> values;

    public CompareSpecRowDTO() {
    }

    public CompareSpecRowDTO(String name, List<String> values) {
        this.name = name;
        this.values = values;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public List<String> getValues() {
        return values;
    }

    public void setValues(List<String> values) {
        this.values = values;
    }
}

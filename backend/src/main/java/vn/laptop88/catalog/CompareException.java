package vn.laptop88.catalog;

import org.springframework.http.HttpStatus;

public class CompareException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    public CompareException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getCode() {
        return code;
    }
}

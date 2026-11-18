package vn.laptop88.payment;


import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "vnpay")

public class VnPayProperties {

    private String tmnCode;
    private String hashSecret;
    private String url;
    private String returnUrl;

    public String getTmnCode() {
        return tmnCode != null ? tmnCode : "TESTTMN";
    }

    public void setTmnCode(String tmnCode) {
        this.tmnCode = tmnCode;
    }

    public String getHashSecret() {
        return hashSecret != null ? hashSecret : "TESTSECRETKEY";
    }

    public void setHashSecret(String hashSecret) {
        this.hashSecret = hashSecret;
    }

    public String getUrl() {
        return url != null ? url : "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
    }

    public void setUrl(String url) {
        this.url = url;
    }

    public String getReturnUrl() {
        return returnUrl != null ? returnUrl : "http://localhost:3000/thanh-toan/ket-qua";
    }

    public void setReturnUrl(String returnUrl) {
        this.returnUrl = returnUrl;
    }
}

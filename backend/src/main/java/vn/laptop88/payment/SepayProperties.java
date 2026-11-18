package vn.laptop88.payment;


import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "sepay")

public class SepayProperties {

    private String env = "sandbox";
    private String merchantId;
    private String secretKey;
    private String ipnSecret;
    private String checkoutUrl = "https://pay-sandbox.sepay.vn/v1/checkout/init";
    private String frontendBaseUrl = "http://localhost:3000";

    public String getEnv() {
        return env != null ? env : "sandbox";
    }

    public void setEnv(String env) {
        this.env = env;
    }

    public String getMerchantId() {
        return merchantId;
    }

    public void setMerchantId(String merchantId) {
        this.merchantId = merchantId;
    }

    public String getSecretKey() {
        return secretKey;
    }

    public void setSecretKey(String secretKey) {
        this.secretKey = secretKey;
    }

    public String getIpnSecret() {
        return ipnSecret;
    }

    public void setIpnSecret(String ipnSecret) {
        this.ipnSecret = ipnSecret;
    }

    public String getCheckoutUrl() {
        return checkoutUrl != null ? checkoutUrl : "https://pay-sandbox.sepay.vn/v1/checkout/init";
    }

    public void setCheckoutUrl(String checkoutUrl) {
        this.checkoutUrl = checkoutUrl;
    }

    public String getFrontendBaseUrl() {
        return frontendBaseUrl != null ? frontendBaseUrl : "http://localhost:3000";
    }

    public void setFrontendBaseUrl(String frontendBaseUrl) {
        this.frontendBaseUrl = frontendBaseUrl;
    }
}

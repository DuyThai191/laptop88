package vn.laptop88.payment;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.UnsupportedEncodingException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class VnPayService {

    private final VnPayProperties vnPayProperties;
    private final OrderRepository orderRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    public VnPayService(VnPayProperties vnPayProperties,
                        OrderRepository orderRepository,
                        PaymentTransactionRepository paymentTransactionRepository) {
        this.vnPayProperties = vnPayProperties;
        this.orderRepository = orderRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
    }

    /**
     * Tạo URL thanh toán VNPay từ thực thể DonHang (Order)
     *
     * @param order      Thực thể đơn hàng chứa mã đơn và tổng tiền
     * @param ipAddress  Địa chỉ IP của client thực hiện giao dịch
     * @return URL thanh toán chuyển hướng sang VNPay Sandbox
     */
    public String createPaymentUrl(Order order, String ipAddress) {
        if (order == null) {
            throw new IllegalArgumentException("Đơn hàng không được để trống");
        }
        long amount = order.getTotalAmount() != null ? order.getTotalAmount().longValue() : 0L;
        return createPaymentUrl(order.getCode(), amount, ipAddress);
    }

    /**
     * Tạo URL thanh toán VNPay từ thực thể GiaoDichThanhToan (PaymentTransaction)
     *
     * @param transaction Thực thể giao dịch thanh toán
     * @param ipAddress   Địa chỉ IP của client
     * @return URL thanh toán chuyển hướng sang VNPay Sandbox
     */
    public String createPaymentUrl(PaymentTransaction transaction, String ipAddress) {
        if (transaction == null || transaction.getOrder() == null) {
            throw new IllegalArgumentException("Giao dịch hoặc đơn hàng không hợp lệ");
        }
        long amount = transaction.getAmount() != null
                ? transaction.getAmount().longValue()
                : transaction.getOrder().getTotalAmount().longValue();
        return createPaymentUrl(transaction.getOrder().getCode(), amount, ipAddress);
    }

    /**
     * Hàm lõi tạo URL thanh toán VNPay theo chuẩn kỹ thuật VNPay v2.1.0
     *
     * @param orderCode Mã đơn hàng dùng làm tham chiếu thanh toán (vnp_TxnRef)
     * @param amount    Số tiền thanh toán thực tế (VND)
     * @param ipAddress Địa chỉ IP client (vnp_IpAddr)
     * @return Chuỗi URL redirect sang cổng VNPay kèm chữ ký bảo mật vnp_SecureHash
     */
    public String createPaymentUrl(String orderCode, long amount, String ipAddress) {
        if (orderCode == null || orderCode.trim().isEmpty()) {
            throw new IllegalArgumentException("Mã đơn hàng không được để trống");
        }

        String vnp_Version = "2.1.0";
        String vnp_Command = "pay";
        String vnp_TxnRef = orderCode.trim();
        String vnp_OrderInfo = "ThanhToanDonHang_" + orderCode.trim();
        String vnp_OrderType = "other";
        String vnp_Locale = "vn";

        // Quy tắc VNPay: Số tiền phải nhân với 100 (không có phần thập phân)
        long vnp_Amount = amount * 100;

        // Quy tắc VNPay: Sử dụng múi giờ Việt Nam (GMT+7)
        Calendar calendar = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));
        SimpleDateFormat formatter = new SimpleDateFormat("yyyyMMddHHmmss");
        formatter.setTimeZone(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"));

        String vnp_CreateDate = formatter.format(calendar.getTime());

        // Thời gian hết hạn thanh toán mặc định sau 15 phút
        calendar.add(Calendar.MINUTE, 15);
        String vnp_ExpireDate = formatter.format(calendar.getTime());

        String clientIp = (ipAddress != null && !ipAddress.trim().isEmpty() && !"unknown".equalsIgnoreCase(ipAddress))
                ? ipAddress.trim()
                : "127.0.0.1";

        Map<String, String> rawParams = new HashMap<>();
        rawParams.put("vnp_Version", vnp_Version);
        rawParams.put("vnp_Command", vnp_Command);
        rawParams.put("vnp_TmnCode", vnPayProperties.getTmnCode());
        rawParams.put("vnp_Amount", String.valueOf(vnp_Amount));
        rawParams.put("vnp_CurrCode", "VND");
        rawParams.put("vnp_TxnRef", vnp_TxnRef);
        rawParams.put("vnp_OrderInfo", vnp_OrderInfo);
        rawParams.put("vnp_OrderType", vnp_OrderType);
        rawParams.put("vnp_Locale", vnp_Locale);
        rawParams.put("vnp_ReturnUrl", vnPayProperties.getReturnUrl());
        rawParams.put("vnp_IpAddr", clientIp);
        rawParams.put("vnp_CreateDate", vnp_CreateDate);
        rawParams.put("vnp_ExpireDate", vnp_ExpireDate);

        // 1. Lọc bỏ hoàn toàn các tham số null hoặc rỗng TRƯỚC KHI sắp xếp
        Map<String, String> vnp_Params = new HashMap<>();
        for (Map.Entry<String, String> entry : rawParams.entrySet()) {
            if (entry.getValue() != null && !entry.getValue().trim().isEmpty()) {
                vnp_Params.put(entry.getKey(), entry.getValue().trim());
            }
        }

        // 2. Sắp xếp các tham số hợp lệ theo thứ tự alphabet A-Z
        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);

        // 3. Xây dựng chuỗi hashData và queryUrl theo chuẩn mã hóa US-ASCII
        StringBuilder hashData = new StringBuilder();
        StringBuilder query = new StringBuilder();

        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);

            try {
                hashData.append(fieldName).append('=').append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));
                query.append(URLEncoder.encode(fieldName, StandardCharsets.US_ASCII.toString()))
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.US_ASCII.toString()));

                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            } catch (UnsupportedEncodingException e) {
                hashData.append(fieldName).append('=').append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8));
                query.append(URLEncoder.encode(fieldName, StandardCharsets.UTF_8))
                        .append('=')
                        .append(URLEncoder.encode(fieldValue, StandardCharsets.UTF_8));
                if (itr.hasNext()) {
                    query.append('&');
                    hashData.append('&');
                }
            }
        }

        // 4. Băm chuỗi hashData bằng HMAC-SHA512
        String vnp_SecureHash = hmacSHA512(vnPayProperties.getHashSecret(), hashData.toString());
        String queryUrl = query.toString() + "&vnp_SecureHash=" + vnp_SecureHash;

        return vnPayProperties.getUrl() + "?" + queryUrl;
    }

    /**
     * Xác thực chữ ký của các tham số trả về từ VNPay (IPN webhook và Return URL)
     *
     * @param fields Tập tham số nhận được từ request query
     * @return true nếu chữ ký hợp lệ và dữ liệu toàn vẹn, ngược lại false
     */
    public boolean verifyIpnSignature(Map<String, String> fields) {
        if (fields == null || fields.isEmpty()) {
            return false;
        }

        String secureHash = fields.get("vnp_SecureHash");
        if (secureHash == null || secureHash.trim().isEmpty()) {
            return false;
        }

        // 1. Lọc bỏ vnp_SecureHash, vnp_SecureHashType và các giá trị null/rỗng
        Map<String, String> vnp_Params = new HashMap<>();
        for (Map.Entry<String, String> entry : fields.entrySet()) {
            String key = entry.getKey();
            String value = entry.getValue();
            if (!"vnp_SecureHash".equalsIgnoreCase(key) &&
                !"vnp_SecureHashType".equalsIgnoreCase(key) &&
                value != null && !value.trim().isEmpty()) {
                vnp_Params.put(key, value.trim());
            }
        }

        // 2. Sắp xếp theo thứ tự alphabet A-Z
        List<String> fieldNames = new ArrayList<>(vnp_Params.keySet());
        Collections.sort(fieldNames);

        // 3. Xây dựng chuỗi hashData dạng raw (tuyệt đối không encode URL khi verify)
        StringBuilder hashData = new StringBuilder();
        Iterator<String> itr = fieldNames.iterator();
        while (itr.hasNext()) {
            String fieldName = itr.next();
            String fieldValue = vnp_Params.get(fieldName);

            hashData.append(fieldName).append('=').append(fieldValue);
            if (itr.hasNext()) {
                hashData.append('&');
            }
        }

        String calculatedHash = hmacSHA512(vnPayProperties.getHashSecret(), hashData.toString());
        return calculatedHash.equalsIgnoreCase(secureHash.trim());
    }

    /**
     * Alias xác thực chữ ký tương thích với các lời gọi hiện hữu
     */
    public boolean verifySignature(Map<String, String> fields) {
        return verifyIpnSignature(fields);
    }

    /**
     * Xử lý IPN Webhook từ VNPay: xác thực chữ ký, đối soát số tiền, kiểm tra idempotent và cập nhật CSDL
     *
     * @param params Tập tham số gửi từ VNPay server
     * @return Map phản hồi chứa RspCode và Message theo định dạng yêu cầu của VNPay
     */
    @Transactional
    public Map<String, String> processIpn(Map<String, String> params) {
        Map<String, String> response = new HashMap<>();

        // 1. Xác thực chữ ký
        if (!verifyIpnSignature(params)) {
            response.put("RspCode", "97");
            response.put("Message", "Invalid Checksum");
            return response;
        }

        String orderCode = params.get("vnp_TxnRef");
        if (orderCode == null || orderCode.trim().isEmpty()) {
            response.put("RspCode", "01");
            response.put("Message", "Order not found");
            return response;
        }

        // 2. Tìm kiếm đơn hàng
        Optional<Order> orderOpt = orderRepository.findByCode(orderCode.trim());
        if (orderOpt.isEmpty()) {
            response.put("RspCode", "01");
            response.put("Message", "Order not found");
            return response;
        }

        Order order = orderOpt.get();

        // 3. Đối chiếu số tiền (vnp_Amount / 100 với tổng tiền đơn hàng)
        String vnpAmountStr = params.get("vnp_Amount");
        if (vnpAmountStr == null || vnpAmountStr.trim().isEmpty()) {
            response.put("RspCode", "04");
            response.put("Message", "Invalid amount");
            return response;
        }

        try {
            long vnpAmount = Long.parseLong(vnpAmountStr.trim());
            long expectedAmount = order.getTotalAmount() != null ? order.getTotalAmount().longValue() * 100 : 0L;
            if (vnpAmount != expectedAmount) {
                response.put("RspCode", "04");
                response.put("Message", "Invalid amount");
                return response;
            }
        } catch (NumberFormatException e) {
            response.put("RspCode", "04");
            response.put("Message", "Invalid amount");
            return response;
        }

        // 4. Xử lý Idempotent: Kiểm tra đơn hàng đã xử lý trước đó chưa
        if (!"PENDING".equalsIgnoreCase(order.getStatus())) {
            response.put("RspCode", "02");
            response.put("Message", "Order already confirmed");
            return response;
        }

        // 5. Cập nhật Database
        String responseCode = params.get("vnp_ResponseCode");
        String transactionStatus = params.get("vnp_TransactionStatus");
        String transactionNo = params.get("vnp_TransactionNo");

        boolean isSuccess = "00".equals(responseCode) && ("00".equals(transactionStatus) || transactionStatus == null);

        if (isSuccess) {
            order.setStatus("CONFIRMED");
            orderRepository.save(order);
            updatePaymentTransaction(order, "SUCCESS", transactionNo, LocalDateTime.now());
        } else {
            updatePaymentTransaction(order, "FAILED", transactionNo, null);
        }

        response.put("RspCode", "00");
        response.put("Message", "Confirm Success");
        return response;
    }

    /**
     * Xử lý cập nhật trạng thái khi Return URL được gọi từ trình duyệt
     *
     * @param params Tập tham số nhận được trên Return URL
     * @return true nếu giao dịch thanh toán thành công, ngược lại false
     */
    @Transactional
    public boolean processReturn(Map<String, String> params) {
        if (!verifyIpnSignature(params)) {
            return false;
        }

        String orderCode = params.get("vnp_TxnRef");
        if (orderCode == null || orderCode.trim().isEmpty()) {
            return false;
        }

        Optional<Order> orderOpt = orderRepository.findByCode(orderCode.trim());
        if (orderOpt.isEmpty()) {
            return false;
        }

        Order order = orderOpt.get();
        String responseCode = params.get("vnp_ResponseCode");
        String transactionStatus = params.get("vnp_TransactionStatus");
        String transactionNo = params.get("vnp_TransactionNo");

        boolean isSuccess = "00".equals(responseCode) && ("00".equals(transactionStatus) || transactionStatus == null);

        // Idempotent: Chỉ cập nhật khi trạng thái đơn hàng là PENDING
        if ("PENDING".equalsIgnoreCase(order.getStatus())) {
            if (isSuccess) {
                order.setStatus("CONFIRMED");
                orderRepository.save(order);
                updatePaymentTransaction(order, "SUCCESS", transactionNo, LocalDateTime.now());
            } else {
                updatePaymentTransaction(order, "FAILED", transactionNo, null);
            }
        }

        return isSuccess;
    }

    private void updatePaymentTransaction(Order order, String status, String transactionNo, LocalDateTime paidAt) {
        List<PaymentTransaction> txns = order.getTransactions();
        if (txns != null && !txns.isEmpty()) {
            for (PaymentTransaction txn : txns) {
                txn.setStatus(status);
                if (transactionNo != null) {
                    txn.setExternalTxnId(transactionNo);
                }
                if (paidAt != null) {
                    txn.setPaidAt(paidAt);
                }
                paymentTransactionRepository.save(txn);
            }
        } else {
            paymentTransactionRepository.findByOrderId(order.getId()).ifPresent(txn -> {
                txn.setStatus(status);
                if (transactionNo != null) {
                    txn.setExternalTxnId(transactionNo);
                }
                if (paidAt != null) {
                    txn.setPaidAt(paidAt);
                }
                paymentTransactionRepository.save(txn);
            });
        }
    }

    /**
     * Hàm helper băm HMAC-SHA512 chuẩn RFC 2104 với US-ASCII encoding
     *
     * @param key  Khóa bí mật (hash-secret)
     * @param data Chuỗi dữ liệu cần băm (hashData)
     * @return Chuỗi Hexadecimal 64 ký tự viết thường
     */
    public static String hmacSHA512(String key, String data) {
        try {
            if (key == null || data == null) {
                return "";
            }
            Mac hmac = Mac.getInstance("HmacSHA512");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.US_ASCII), "HmacSHA512");
            hmac.init(secretKey);
            byte[] bytes = hmac.doFinal(data.getBytes(StandardCharsets.US_ASCII));
            StringBuilder sb = new StringBuilder(2 * bytes.length);
            for (byte b : bytes) {
                sb.append(String.format("%02x", b & 0xff));
            }
            return sb.toString();
        } catch (Exception e) {
            return "";
        }
    }
}

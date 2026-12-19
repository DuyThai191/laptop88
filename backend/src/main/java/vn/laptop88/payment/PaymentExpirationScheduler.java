package vn.laptop88.payment;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.order.OrderService;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Tác vụ nền chạy định kỳ mỗi 1 phút:
 * 1. Đánh dấu EXPIRED cho các giao dịch thanh toán trực tuyến PENDING quá 15 phút (giữ đơn PENDING, không hoàn tồn kho).
 * 2. Tự hủy đơn thanh toán trực tuyến PENDING quá 24 giờ chưa có giao dịch SUCCESS và hoàn lại tồn kho.
 */
@Component
public class PaymentExpirationScheduler {

    private static final Logger log = LoggerFactory.getLogger(PaymentExpirationScheduler.class);

    static final long TRANSACTION_EXPIRE_MINUTES = 15;
    static final long ORDER_AUTO_CANCEL_HOURS = 24;

    private final PaymentTransactionRepository paymentTransactionRepository;
    private final OrderRepository orderRepository;
    private final OrderService orderService;

    public PaymentExpirationScheduler(PaymentTransactionRepository paymentTransactionRepository,
                                      OrderRepository orderRepository,
                                      OrderService orderService) {
        this.paymentTransactionRepository = paymentTransactionRepository;
        this.orderRepository = orderRepository;
        this.orderService = orderService;
    }

    /**
     * Nhánh 4: Quét giao dịch trực tuyến PENDING quá 15 phút -> EXPIRED.
     * Đơn hàng giữ nguyên PENDING và tồn kho giữ nguyên.
     */
    @Scheduled(fixedRate = 60_000)
    @Transactional
    public int expirePendingTransactions() {
        LocalDateTime cutoff = LocalDateTime.now().minusMinutes(TRANSACTION_EXPIRE_MINUTES);
        List<PaymentTransaction> expiredList = paymentTransactionRepository.findExpiredPendingOnlineTransactions(cutoff);

        int count = 0;
        for (PaymentTransaction tx : expiredList) {
            tx.setStatus(PaymentTransactionStatus.EXPIRED.getValue());
            paymentTransactionRepository.save(tx);
            count++;
        }

        if (count > 0) {
            log.info("Đã tự động chuyển {} giao dịch thanh toán trực tuyến quá 15 phút sang Hết hạn", count);
        }
        return count;
    }

    /**
     * Nhánh 5: Quét đơn thanh toán trực tuyến PENDING quá 24 giờ chưa có giao dịch SUCCESS -> CANCELLED + hoàn tồn kho.
     */
    @Scheduled(fixedRate = 60_000)
    public int cancelOverdueOnlineOrders() {
        LocalDateTime cutoff = LocalDateTime.now().minusHours(ORDER_AUTO_CANCEL_HOURS);
        List<Order> overdueOrders = orderRepository.findOverduePendingOnlineOrders(cutoff);

        int cancelledCount = 0;
        for (Order order : overdueOrders) {
            try {
                orderService.cancelOrder(order.getCode(), null, true);
                cancelledCount++;
                log.info("Đã tự động hủy đơn hàng quá hạn 24 giờ {} và hoàn lại tồn kho", order.getCode());
            } catch (Exception ex) {
                log.error("Lỗi khi tự động hủy đơn hàng quá hạn {}: {}", order.getCode(), ex.getMessage());
            }
        }
        return cancelledCount;
    }
}

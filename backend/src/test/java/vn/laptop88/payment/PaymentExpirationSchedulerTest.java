package vn.laptop88.payment;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import vn.laptop88.cart.CartItemRepository;
import vn.laptop88.cart.CartRepository;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;
import vn.laptop88.catalog.ProductColorRepository;
import vn.laptop88.catalog.ProductRepository;
import vn.laptop88.order.Order;
import vn.laptop88.order.OrderItem;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.order.OrderService;
import vn.laptop88.user.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PaymentExpirationSchedulerTest {

    @Mock
    private PaymentTransactionRepository paymentTransactionRepository;

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private CartRepository cartRepository;

    @Mock
    private CartItemRepository cartItemRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private ProductColorRepository productColorRepository;

    @Mock
    private PaymentMethodRepository paymentMethodRepository;

    private PaymentExpirationScheduler scheduler;

    @BeforeEach
    void setUp() {
        OrderService orderService = new OrderService(
                orderRepository,
                userRepository,
                cartRepository,
                cartItemRepository,
                productRepository,
                productColorRepository,
                paymentMethodRepository,
                paymentTransactionRepository
        );
        scheduler = new PaymentExpirationScheduler(paymentTransactionRepository, orderRepository, orderService);
    }

    @Test
    void expirePendingTransactions_marksExpiredAfter15Minutes_keepsOrderPending() {
        Order order = new Order();
        order.setId(1L);
        order.setCode("L88-20261122-0001");
        order.setStatus("Chờ thanh toán");
        order.setTotalAmount(new BigDecimal("19990000"));

        PaymentMethod sepay = new PaymentMethod("SEPAY", "Thanh toán SePay");
        PaymentTransaction tx = new PaymentTransaction(
                order,
                sepay,
                order.getTotalAmount(),
                PaymentTransactionStatus.PENDING.getValue(),
                "L88-20261122-0001-12345"
        );
        tx.setCreatedAt(LocalDateTime.now().minusMinutes(20));

        when(paymentTransactionRepository.findExpiredPendingOnlineTransactions(any(LocalDateTime.class)))
                .thenReturn(List.of(tx));

        int count = scheduler.expirePendingTransactions();

        assertEquals(1, count);
        assertEquals(PaymentTransactionStatus.EXPIRED.getValue(), tx.getStatus());
        assertEquals("Chờ thanh toán", order.getStatus());
        verify(paymentTransactionRepository, times(1)).save(tx);
        verify(productColorRepository, never()).releaseStock(any(), any());
    }

    @Test
    void cancelOverdueOnlineOrders_cancelsOrdersPast24Hours_andRestoresStock() {
        Product laptop = new Product();
        laptop.setId(101L);
        laptop.setName("Dell 15");
        laptop.setPrice(new BigDecimal("16990000"));
        ProductColor laptopColor = new ProductColor(1001L, "Đen (Black)", laptop);

        Order overdue = new Order();
        overdue.setId(10L);
        overdue.setCode("L88-20261120-0010");
        overdue.setStatus("Chờ thanh toán");
        overdue.setOrderDate(LocalDateTime.now().minusHours(25));
        overdue.setTotalAmount(new BigDecimal("33980000"));

        OrderItem item = new OrderItem(overdue, laptopColor, "Dell 15", 2, new BigDecimal("16990000"));
        overdue.getItems().add(item);

        PaymentMethod sepay = new PaymentMethod("SEPAY", "Thanh toán SePay");
        PaymentTransaction expiredTx = new PaymentTransaction(
                overdue,
                sepay,
                overdue.getTotalAmount(),
                PaymentTransactionStatus.EXPIRED.getValue(),
                "L88-20261120-0010-1"
        );
        overdue.getTransactions().add(expiredTx);

        when(orderRepository.findOverduePendingOnlineOrders(any(LocalDateTime.class)))
                .thenReturn(List.of(overdue));
        when(orderRepository.findByCode("L88-20261120-0010"))
                .thenReturn(Optional.of(overdue));
        when(orderRepository.save(any(Order.class)))
                .thenAnswer(inv -> inv.getArgument(0));

        int cancelled = scheduler.cancelOverdueOnlineOrders();

        assertEquals(1, cancelled);
        assertEquals("Đã hủy", overdue.getStatus());
        // Giữ nguyên trạng thái Hết hạn của giao dịch cũ
        assertEquals(PaymentTransactionStatus.EXPIRED.getValue(), expiredTx.getStatus());
        // Hoàn lại đúng 2 máy vào tồn kho theo màu (MauSac.soLuongTon)
        verify(productColorRepository, times(1)).releaseStock(1001L, 2);
        verify(orderRepository, times(1)).save(overdue);
    }

    @Test
    void cancelOverdueOnlineOrders_continuesWhenOneOrderFails() {
        Order missingOrder = new Order();
        missingOrder.setCode("L88-20261120-0099");

        Product mouse = new Product();
        mouse.setId(202L);
        mouse.setName("Chuột Logitech");
        mouse.setPrice(new BigDecimal("990000"));
        ProductColor mouseColor = new ProductColor(2002L, "Mặc định", mouse);

        Order goodOrder = new Order();
        goodOrder.setId(11L);
        goodOrder.setCode("L88-20261120-0100");
        goodOrder.setStatus("Chờ thanh toán");
        goodOrder.setOrderDate(LocalDateTime.now().minusHours(26));
        goodOrder.setTotalAmount(new BigDecimal("990000"));
        goodOrder.getItems().add(new OrderItem(goodOrder, mouseColor, "Chuột Logitech", 1, new BigDecimal("990000")));

        when(orderRepository.findOverduePendingOnlineOrders(any(LocalDateTime.class)))
                .thenReturn(List.of(missingOrder, goodOrder));
        when(orderRepository.findByCode("L88-20261120-0099")).thenReturn(Optional.empty());
        when(orderRepository.findByCode("L88-20261120-0100")).thenReturn(Optional.of(goodOrder));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        int cancelled = scheduler.cancelOverdueOnlineOrders();

        assertEquals(1, cancelled);
        assertEquals("Đã hủy", goodOrder.getStatus());
        verify(productColorRepository, times(1)).releaseStock(2002L, 1);
    }
}

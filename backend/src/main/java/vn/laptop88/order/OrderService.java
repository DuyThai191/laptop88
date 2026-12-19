package vn.laptop88.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.cart.Cart;
import vn.laptop88.cart.CartItem;
import vn.laptop88.cart.CartItemRepository;
import vn.laptop88.cart.CartRepository;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;
import vn.laptop88.catalog.ProductColorRepository;
import vn.laptop88.catalog.ProductRepository;
import vn.laptop88.order.dto.CreateOrderRequest;
import vn.laptop88.order.dto.OrderDTO;
import vn.laptop88.order.dto.StatisticsDTO;
import vn.laptop88.payment.PaymentMethod;
import vn.laptop88.payment.PaymentMethodRepository;
import vn.laptop88.payment.PaymentTransaction;
import vn.laptop88.payment.PaymentTransactionRepository;
import vn.laptop88.promotion.PromotionPricing;
import vn.laptop88.user.User;
import vn.laptop88.user.UserRepository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final ProductColorRepository productColorRepository;
    private final PaymentMethodRepository paymentMethodRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;

    public OrderService(OrderRepository orderRepository,
                        UserRepository userRepository,
                        CartRepository cartRepository,
                        CartItemRepository cartItemRepository,
                        ProductRepository productRepository,
                        ProductColorRepository productColorRepository,
                        PaymentMethodRepository paymentMethodRepository,
                        PaymentTransactionRepository paymentTransactionRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.productColorRepository = productColorRepository;
        this.paymentMethodRepository = paymentMethodRepository;
        this.paymentTransactionRepository = paymentTransactionRepository;
    }

    private record LineItemSpec(Product product, int quantity, ProductColor color) {}

    @Transactional
    public OrderDTO createOrder(Long userId, CreateOrderRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thông tin người dùng"));

        boolean isDirectBuyNow = req.getItems() != null && !req.getItems().isEmpty();
        Cart cart = null;
        List<LineItemSpec> lineItems = new ArrayList<>();

        if (isDirectBuyNow) {
            // Luồng Mua ngay: chỉ lấy đúng sản phẩm & màu truyền lên, KHÔNG động vào giỏ hàng
            for (CreateOrderRequest.BuyNowItem buyItem : req.getItems()) {
                Product product = productRepository.findById(buyItem.getProductId())
                        .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với mã " + buyItem.getProductId()));
                int qty = buyItem.getQuantity() != null ? buyItem.getQuantity() : 1;
                ProductColor resolvedColor = null;
                if (buyItem.getColorId() != null && product.getColors() != null) {
                    resolvedColor = product.getColors().stream()
                            .filter(c -> buyItem.getColorId().equals(c.getId()))
                            .findFirst()
                            .orElseThrow(() -> new IllegalArgumentException("Màu sắc không hợp lệ cho sản phẩm " + product.getName()));
                } else if (buyItem.getColor() != null && !buyItem.getColor().trim().isEmpty() && product.getColors() != null) {
                    String wanted = buyItem.getColor().trim();
                    resolvedColor = product.getColors().stream()
                            .filter(c -> c.getName() != null && c.getName().equalsIgnoreCase(wanted))
                            .findFirst()
                            .orElse(null);
                }
                if (resolvedColor == null && product.getColors() != null && !product.getColors().isEmpty()) {
                    resolvedColor = product.getColors().stream()
                            .filter(c -> c.getStock() != null && c.getStock() > 0)
                            .findFirst()
                            .orElse(product.getColors().get(0));
                }
                if (resolvedColor == null) {
                    throw new IllegalStateException("Sản phẩm " + product.getName() + " chưa có thông tin màu sắc và tồn kho");
                }
                lineItems.add(new LineItemSpec(product, qty, resolvedColor));
            }
        } else {
            // Luồng thanh toán từ giỏ hàng thông thường
            cart = cartRepository.findByUserId(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy giỏ hàng của bạn"));

            List<CartItem> cartItems = cartItemRepository.findByCartId(cart.getId());
            if (cartItems.isEmpty()) {
                throw new IllegalArgumentException("Giỏ hàng của bạn đang trống");
            }
            for (CartItem item : cartItems) {
                lineItems.add(new LineItemSpec(item.getProduct(), item.getQuantity(), item.getColor()));
            }
        }

        // 1. Trừ tồn kho nguyên tử theo màu (MauSac.soLuongTon) & tính tổng tiền sau khuyến mãi từ DB
        BigDecimal totalAmount = BigDecimal.ZERO;
        java.time.LocalDateTime pricingNow = PromotionPricing.nowVn();
        Map<Long, BigDecimal> effectivePrices = new LinkedHashMap<>();
        for (LineItemSpec item : lineItems) {
            Product product = item.product();
            ProductColor color = item.color();
            if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
                throw new IllegalStateException("Sản phẩm " + product.getName() + " hiện không mở bán");
            }
            if (color == null || color.getId() == null) {
                throw new IllegalStateException("Thiếu thông tin màu sắc cho sản phẩm " + product.getName());
            }

            int reserved = productColorRepository.reserveStock(color.getId(), item.quantity());
            if (reserved == 0) {
                throw new IllegalStateException("Sản phẩm '" + product.getName() + "' (màu " + color.getName() + ") không đủ số lượng tồn kho");
            }

            BigDecimal effectivePrice = PromotionPricing.resolve(product, pricingNow).effectivePrice();
            effectivePrices.put(color.getId(), effectivePrice);
            BigDecimal itemTotal = effectivePrice.multiply(BigDecimal.valueOf(item.quantity()));
            totalAmount = totalAmount.add(itemTotal);
        }

        // 2. Tạo mã đơn hàng dạng L88-yyyyMMdd-NNNN
        String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomSuffix = String.format("%04d", new Random().nextInt(10000));
        String orderCode = "L88-" + dateStr + "-" + randomSuffix;

        String rawMethod = req.getPaymentMethod() != null ? req.getPaymentMethod().trim().toUpperCase() : "COD";
        String methodCode = "SEPAY".equals(rawMethod) ? "SEPAY" : "COD";
        String initialOrderStatus = "SEPAY".equals(methodCode)
                ? OrderStatus.CHO_THANH_TOAN
                : OrderStatus.CHO_XAC_NHAN;

        // 3. Tạo đơn hàng
        Order order = new Order();
        order.setCode(orderCode);
        order.setUser(user);
        order.setHoTen(req.getHoTen().trim());
        order.setSoDT(req.getSoDT().trim());
        order.setDiaChi(req.getDiaChi().trim());
        order.setNote(req.getNote());
        order.setTotalAmount(totalAmount);
        order.setStatus(initialOrderStatus);
        order.setOrderDate(LocalDateTime.now());

        Order savedOrder = orderRepository.save(order);

        // 4. Lưu chi tiết đơn hàng (Snapshot tên và giá lúc mua, khóa chính maDH + maMau)
        for (LineItemSpec item : lineItems) {
            Product product = item.product();
            ProductColor color = item.color();
            BigDecimal unitPrice = effectivePrices.getOrDefault(color.getId(), product.getPrice());
            OrderItem orderItem = new OrderItem(
                    savedOrder,
                    color,
                    product.getName(),
                    item.quantity(),
                    unitPrice
            );
            savedOrder.getItems().add(orderItem);
        }

        // 5. Khởi tạo giao dịch thanh toán
        PaymentMethod paymentMethod = paymentMethodRepository.findByName(methodCode)
                .orElseGet(() -> paymentMethodRepository.save(new PaymentMethod(methodCode, "Thanh toán " + methodCode)));

        PaymentTransaction transaction = new PaymentTransaction(
                savedOrder,
                paymentMethod,
                totalAmount,
                vn.laptop88.payment.PaymentTransactionStatus.PENDING.getValue()
        );
        paymentTransactionRepository.save(transaction);
        savedOrder.getTransactions().add(transaction);

        // 6. Chỉ xóa giỏ hàng khi đặt hàng từ giỏ hàng (Mua ngay giữ nguyên giỏ hàng hiện có)
        if (!isDirectBuyNow && cart != null) {
            cartItemRepository.deleteByCartId(cart.getId());
        }

        return OrderDTO.fromEntity(savedOrder);
    }

    @Transactional(readOnly = true)
    public Page<OrderDTO> getMyOrders(Long userId, String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("orderDate").descending());
        Page<Order> orderPage;
        if (status != null && !status.trim().isEmpty()) {
            orderPage = orderRepository.findByUserIdAndStatus(userId, status.trim(), pageable);
        } else {
            orderPage = orderRepository.findByUserId(userId, pageable);
        }
        return orderPage.map(OrderDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public OrderDTO getOrderByCode(String code, Long userId, boolean isAdmin) {
        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + code));

        if (!isAdmin && !order.getUser().getId().equals(userId)) {
            throw new IllegalStateException("Bạn không có quyền xem đơn hàng này");
        }

        return OrderDTO.fromEntity(order);
    }

    @Transactional
    public OrderDTO cancelOrder(String code, Long userId, boolean isAdmin) {
        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + code));

        if (!isAdmin && !order.getUser().getId().equals(userId)) {
            throw new IllegalStateException("Bạn không có quyền thao tác trên đơn hàng này");
        }

        if (!isAdmin && !OrderStatus.isPending(order.getStatus())) {
            throw new IllegalStateException("Chỉ có thể hủy đơn hàng khi đang ở trạng thái Chờ thanh toán hoặc Chờ xác nhận");
        }

        if (isAdmin && !OrderStatus.isPending(order.getStatus()) && !OrderStatus.isConfirmed(order.getStatus())) {
            throw new IllegalStateException("Không thể hủy đơn hàng đã giao hoặc đã hoàn tất");
        }

        // Hoàn lại số lượng tồn kho theo màu (MauSac.soLuongTon)
        for (OrderItem item : order.getItems()) {
            if (item.getColor() != null && item.getColor().getId() != null) {
                productColorRepository.releaseStock(item.getColor().getId(), item.getQuantity());
            }
        }

        order.setStatus(OrderStatus.DA_HUY);

        // Cập nhật giao dịch thanh toán đang "Đang xử lý" thành "Thất bại" (giữ nguyên Hết hạn/Đã hủy/Thành công)
        for (PaymentTransaction txn : order.getTransactions()) {
            if (vn.laptop88.payment.PaymentTransactionStatus.PENDING.getValue().equalsIgnoreCase(txn.getStatus())) {
                txn.setStatus(vn.laptop88.payment.PaymentTransactionStatus.FAILED.getValue());
                paymentTransactionRepository.save(txn);
            }
        }

        Order saved = orderRepository.save(order);
        return OrderDTO.fromEntity(saved);
    }

    @Transactional
    public OrderDTO updateOrderStatusAdmin(String code, String newStatus) {
        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + code));

        boolean isSepay = order.getTransactions() != null && order.getTransactions().stream()
                .anyMatch(t -> t.getPaymentMethod() != null && "SEPAY".equalsIgnoreCase(t.getPaymentMethod().getName()));

        String normalizedStatus = OrderStatus.normalize(newStatus, isSepay);

        if (OrderStatus.DA_HUY.equals(normalizedStatus) && !OrderStatus.isCancelled(order.getStatus())) {
            return cancelOrder(code, null, true);
        }

        order.setStatus(normalizedStatus);

        // Nếu COD hoàn tất ("Hoàn tất"), đánh dấu giao dịch thanh toán thành "Thành công"
        if (OrderStatus.HOAN_TAT.equals(normalizedStatus)) {
            for (PaymentTransaction txn : order.getTransactions()) {
                if (txn.getPaymentMethod() != null && "COD".equalsIgnoreCase(txn.getPaymentMethod().getName())) {
                    txn.setStatus(vn.laptop88.payment.PaymentTransactionStatus.SUCCESS.getValue());
                    txn.setPaidAt(LocalDateTime.now());
                    paymentTransactionRepository.save(txn);
                }
            }
        }

        Order saved = orderRepository.save(order);
        return OrderDTO.fromEntity(saved);
    }

    @Transactional(readOnly = true)
    public Page<OrderDTO> getAdminOrders(String status, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("orderDate").descending());
        Page<Order> orderPage;
        if (status != null && !status.trim().isEmpty()) {
            orderPage = orderRepository.findByStatus(status.trim(), pageable);
        } else {
            orderPage = orderRepository.findAll(pageable);
        }
        return orderPage.map(OrderDTO::fromEntity);
    }

    @Transactional(readOnly = true)
    public StatisticsDTO getOrderStatistics(String type, LocalDate startDate, LocalDate endDate) {
        if (startDate == null || endDate == null) {
            throw new IllegalArgumentException("Vui lòng chọn khoảng thời gian thống kê");
        }
        if (startDate.isAfter(endDate)) {
            throw new IllegalArgumentException("Khoảng thời gian không hợp lệ");
        }

        LocalDateTime startDateTime = startDate.atStartOfDay();
        LocalDateTime endDateTime = endDate.atTime(23, 59, 59, 999999999);

        // Theo use case 2.2.3: "Chỉ tính các đơn hàng có trạng thái là 'Hoàn tất'"
        List<Order> orders = orderRepository.findByStatusAndOrderDateBetween(OrderStatus.HOAN_TAT, startDateTime, endDateTime);

        boolean isMonth = "month".equalsIgnoreCase(type);
        DateTimeFormatter keyFormatter = isMonth ? DateTimeFormatter.ofPattern("yyyy-MM") : DateTimeFormatter.ofPattern("yyyy-MM-dd");
        DateTimeFormatter labelFormatter = isMonth ? DateTimeFormatter.ofPattern("MM/yyyy") : DateTimeFormatter.ofPattern("dd/MM/yyyy");

        Map<String, StatisticsDTO.StatisticRowDTO> rowMap = new LinkedHashMap<>();

        LocalDate curr = startDate;
        while (!curr.isAfter(endDate)) {
            String k = curr.format(keyFormatter);
            String label = curr.format(labelFormatter);
            if (!rowMap.containsKey(k)) {
                rowMap.put(k, new StatisticsDTO.StatisticRowDTO(label, k, 0, 0, BigDecimal.ZERO));
            }
            curr = isMonth ? curr.plusMonths(1).withDayOfMonth(1) : curr.plusDays(1);
        }

        int totalOrders = 0;
        int totalItemsSold = 0;
        BigDecimal totalRevenue = BigDecimal.ZERO;

        for (Order order : orders) {
            totalOrders++;
            BigDecimal amt = order.getTotalAmount() != null ? order.getTotalAmount() : BigDecimal.ZERO;
            totalRevenue = totalRevenue.add(amt);

            int itemsInOrder = 0;
            if (order.getItems() != null) {
                for (OrderItem item : order.getItems()) {
                    itemsInOrder += item.getQuantity() != null ? item.getQuantity() : 0;
                }
            }
            totalItemsSold += itemsInOrder;

            String k = order.getOrderDate().format(keyFormatter);
            StatisticsDTO.StatisticRowDTO row = rowMap.get(k);
            if (row != null) {
                row.setOrderCount(row.getOrderCount() + 1);
                row.setItemsSold(row.getItemsSold() + itemsInOrder);
                row.setRevenue(row.getRevenue().add(amt));
            }
        }

        List<StatisticsDTO.StatisticRowDTO> detailList = new ArrayList<>(rowMap.values());

        DateTimeFormatter outputDateFmt = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        return new StatisticsDTO(
                isMonth ? "month" : "date",
                startDate.format(outputDateFmt),
                endDate.format(outputDateFmt),
                totalOrders,
                totalItemsSold,
                totalRevenue,
                detailList
        );
    }

    @Transactional
    public void deleteOrderByCode(String code) {
        Order order = orderRepository.findByCode(code)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy đơn hàng với mã: " + code));
        orderRepository.delete(order);
    }
}

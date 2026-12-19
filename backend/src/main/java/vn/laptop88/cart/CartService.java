package vn.laptop88.cart;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.cart.dto.AddToCartRequest;
import vn.laptop88.cart.dto.CartDTO;
import vn.laptop88.cart.dto.StockValidationIssueDTO;
import vn.laptop88.cart.dto.UpdateCartItemRequest;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;
import vn.laptop88.catalog.ProductRepository;
import vn.laptop88.promotion.PromotionPricing;
import vn.laptop88.user.User;
import vn.laptop88.user.UserRepository;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

@Service
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartService(CartRepository cartRepository,
                       CartItemRepository cartItemRepository,
                       ProductRepository productRepository,
                       UserRepository userRepository) {
        this.cartRepository = cartRepository;
        this.cartItemRepository = cartItemRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public Cart getOrCreateCart(Long userId) {
        return cartRepository.findByUserId(userId).orElseGet(() -> {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với ID: " + userId));
            return cartRepository.save(new Cart(user));
        });
    }

    @Transactional(readOnly = true)
    public CartDTO getCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return mapToCartDTO(items);
    }

    @Transactional(readOnly = true)
    public CartDTO getCartDTO(Long userId) {
        return getCart(userId);
    }

    @Transactional
    public CartDTO addToCart(Long userId, AddToCartRequest req) {
        if (req.getQuantity() == null || req.getQuantity() < 1) {
            throw new IllegalArgumentException("Số lượng sản phẩm tối thiểu là 1");
        }

        Cart cart = getOrCreateCart(userId);

        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm với ID: " + req.getProductId()));

        // Kiểm tra trạng thái sản phẩm phải là ACTIVE
        if (product.getStatus() == null || !"ACTIVE".equalsIgnoreCase(product.getStatus())) {
            throw new IllegalArgumentException("Sản phẩm ngừng kinh doanh");
        }

        // Xác định phiên bản màu (nếu không truyền colorId thì tự chọn màu đầu tiên còn hàng, hoặc màu đầu tiên)
        ProductColor color;
        if (req.getColorId() != null) {
            color = product.getColors().stream()
                    .filter(c -> c.getId().equals(req.getColorId()))
                    .findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("Màu sắc không hợp lệ cho sản phẩm này"));
        } else {
            color = product.getColors().stream()
                    .filter(c -> c.getStock() != null && c.getStock() > 0)
                    .findFirst()
                    .orElseGet(() -> product.getColors().stream().findFirst().orElse(null));
            if (color == null) {
                throw new IllegalArgumentException("Sản phẩm chưa có thông tin màu sắc và tồn kho.");
            }
        }

        int availableStock = color.getStock() != null ? color.getStock() : 0;
        if (availableStock <= 0) {
            throw new IllegalArgumentException("Màu \"" + color.getName() + "\" của sản phẩm này hiện đã hết hàng.");
        }

        BigDecimal effectivePrice = PromotionPricing.resolve(product).effectivePrice();

        CartItem item = cartItemRepository.findByCartIdAndColorId(cart.getId(), color.getId())
                .orElse(null);

        if (item != null) {
            int existingQty = item.getQuantity() != null ? item.getQuantity() : 0;
            int totalQuantity = existingQty + req.getQuantity();
            if (totalQuantity > availableStock) {
                if (existingQty > 0) {
                    throw new IllegalArgumentException(
                            "Giỏ hàng đã có " + existingQty + " sản phẩm màu \"" + color.getName()
                                    + "\", không thể thêm vượt quá tồn kho hiện có (" + availableStock + " sản phẩm).");
                }
                throw new IllegalArgumentException(
                        "Số lượng vượt quá tồn kho màu \"" + color.getName() + "\" (chỉ còn " + availableStock + " sản phẩm).");
            }
            item.setQuantity(totalQuantity);
            item.setUnitPrice(effectivePrice);
            cartItemRepository.save(item);
        } else {
            if (req.getQuantity() > availableStock) {
                throw new IllegalArgumentException(
                        "Số lượng vượt quá tồn kho màu \"" + color.getName() + "\" (chỉ còn " + availableStock + " sản phẩm).");
            }
            CartItem newItem = new CartItem(cart, color, req.getQuantity(), effectivePrice);
            cartItemRepository.save(newItem);
        }

        return getCart(userId);
    }

    @Transactional
    public CartDTO updateCartItem(Long userId, Long colorOrProductId, UpdateCartItemRequest req) {
        Cart cart = getOrCreateCart(userId);

        CartItem item = cartItemRepository.findByCartIdAndColorId(cart.getId(), colorOrProductId)
                .orElseGet(() -> {
                    List<CartItem> byProduct = cartItemRepository.findByCartIdAndProductId(cart.getId(), colorOrProductId);
                    return byProduct.size() == 1 ? byProduct.get(0) : null;
                });
        if (item == null) {
            throw new IllegalArgumentException("Sản phẩm không có trong giỏ hàng");
        }

        Product product = item.getProduct();

        if (req.getQuantity() == null || req.getQuantity() < 1) {
            throw new IllegalArgumentException("Số lượng sản phẩm tối thiểu là 1");
        }

        if (product.getStatus() == null || !"ACTIVE".equalsIgnoreCase(product.getStatus())) {
            throw new IllegalArgumentException("Sản phẩm ngừng kinh doanh");
        }

        // Chỉ kiểm tra tồn kho khi bấm "Tiến hành đặt hàng" (validate-stock) và khi tạo đơn hàng (OrderService)
        item.setQuantity(req.getQuantity());
        item.setUnitPrice(PromotionPricing.resolve(product).effectivePrice());

        cartItemRepository.save(item);
        return getCart(userId);
    }

    @Transactional(readOnly = true)
    public List<StockValidationIssueDTO> validateCartStock(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        if (items.isEmpty()) {
            throw new IllegalArgumentException("Giỏ hàng của bạn đang trống");
        }

        List<StockValidationIssueDTO> issues = new ArrayList<>();
        for (CartItem item : items) {
            ProductColor color = item.getColor();
            Product product = item.getProduct();
            String label = product.getName() + (color != null && color.getName() != null ? " (" + color.getName() + ")" : "");
            int requestedQty = item.getQuantity() != null ? item.getQuantity() : 0;
            int availableStock = (color != null && color.getStock() != null) ? color.getStock() : 0;
            boolean isActive = product.getStatus() != null && "ACTIVE".equalsIgnoreCase(product.getStatus());

            Long colorId = color != null ? color.getId() : null;
            if (!isActive) {
                issues.add(new StockValidationIssueDTO(
                        product.getId(),
                        colorId,
                        label,
                        requestedQty,
                        0,
                        "INACTIVE",
                        "Sản phẩm \"" + label + "\" hiện đã ngừng kinh doanh hoặc bị ẩn."
                ));
            } else if (availableStock <= 0) {
                issues.add(new StockValidationIssueDTO(
                        product.getId(),
                        colorId,
                        label,
                        requestedQty,
                        0,
                        "OUT_OF_STOCK",
                        "Sản phẩm \"" + label + "\" hiện đã hết hàng trong kho."
                ));
            } else if (requestedQty > availableStock) {
                issues.add(new StockValidationIssueDTO(
                        product.getId(),
                        colorId,
                        label,
                        requestedQty,
                        availableStock,
                        "INSUFFICIENT_STOCK",
                        "Sản phẩm \"" + label + "\" vượt quá tồn kho (bạn chọn " + requestedQty + ", chỉ còn " + availableStock + " máy)."
                ));
            }
        }
        return issues;
    }

    @Transactional
    public CartDTO removeCartItem(Long userId, Long colorOrProductId) {
        Cart cart = getOrCreateCart(userId);
        Optional<CartItem> byColor = cartItemRepository.findByCartIdAndColorId(cart.getId(), colorOrProductId);
        if (byColor.isPresent()) {
            cartItemRepository.deleteByCartIdAndColorId(cart.getId(), colorOrProductId);
        } else {
            List<CartItem> byProduct = cartItemRepository.findByCartIdAndProductId(cart.getId(), colorOrProductId);
            for (CartItem ci : byProduct) {
                cartItemRepository.deleteByCartIdAndColorId(cart.getId(), ci.getColor().getId());
            }
        }
        return getCart(userId);
    }

    @Transactional
    public void clearCart(Long userId) {
        Cart cart = getOrCreateCart(userId);
        cartItemRepository.deleteByCartId(cart.getId());
    }

    private CartDTO mapToCartDTO(List<CartItem> items) {
        List<CartDTO.CartItemDTO> dtoList = new ArrayList<>();
        for (CartItem item : items) {
            Product p = item.getProduct();
            PromotionPricing.ResolvedPrice pricing = PromotionPricing.resolve(p);
            BigDecimal unitPrice = pricing.effectivePrice();
            BigDecimal totalPrice = unitPrice.multiply(BigDecimal.valueOf(item.getQuantity()));

            CartDTO.CartItemDTO.CartItemDTOBuilder builder = CartDTO.CartItemDTO.builder()
                    .productId(p.getId())
                    .productName(p.getName())
                    .productSlug(p.getSlug())
                    .quantity(item.getQuantity())
                    .stock(item.getColor() != null && item.getColor().getStock() != null ? item.getColor().getStock() : 0)
                    .unitPrice(unitPrice)
                    .totalPrice(totalPrice)
                    .imageUrl(!p.getImages().isEmpty() ? p.getImages().get(0).getUrl() : null)
                    .colorId(item.getColor() != null ? item.getColor().getId() : null)
                    .colorName(item.getColor() != null ? item.getColor().getName() : null);

            if (pricing.hasPromotion()) {
                builder.originalPrice(pricing.basePrice())
                        .discountPercent(pricing.discountPercent())
                        .promotionName(pricing.promotionName());
            }

            dtoList.add(builder.build());
        }
        return new CartDTO(dtoList);
    }
}

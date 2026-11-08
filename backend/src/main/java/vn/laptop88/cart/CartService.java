package vn.laptop88.cart;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.cart.dto.AddToCartRequest;
import vn.laptop88.cart.dto.CartDTO;
import vn.laptop88.cart.dto.UpdateCartItemRequest;
import vn.laptop88.catalog.Product;
import vn.laptop88.catalog.ProductColor;
import vn.laptop88.catalog.ProductRepository;
import vn.laptop88.user.User;
import vn.laptop88.user.UserRepository;

import java.util.ArrayList;
import java.util.List;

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
    public CartDTO getCartDTO(Long userId) {
        Cart cart = getOrCreateCart(userId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return mapToCartDTO(items);
    }

    @Transactional
    public CartDTO addToCart(Long userId, AddToCartRequest req) {
        Cart cart = getOrCreateCart(userId);

        Product product = productRepository.findById(req.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy sản phẩm"));

        if (!"ACTIVE".equalsIgnoreCase(product.getStatus())) {
            throw new IllegalArgumentException("Sản phẩm hiện không mở bán");
        }

        if (product.getStock() < req.getQuantity()) {
            throw new IllegalArgumentException("Sản phẩm không đủ số lượng tồn kho (chỉ còn " + product.getStock() + ")");
        }

        ProductColor color = null;
        if (req.getColorId() != null) {
            color = product.getColors().stream()
                    .filter(c -> c.getId().equals(req.getColorId()))
                    .findFirst()
                    .orElse(null);
        }

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), product.getId())
                .orElse(null);

        if (item != null) {
            int newQuantity = item.getQuantity() + req.getQuantity();
            if (newQuantity > product.getStock()) {
                throw new IllegalArgumentException("Số lượng trong giỏ vượt quá tồn kho (tối đa " + product.getStock() + ")");
            }
            item.setQuantity(newQuantity);
            item.setUnitPrice(product.getPrice());
            if (color != null) {
                item.setColor(color);
            }
            cartItemRepository.save(item);
        } else {
            CartItem newItem = new CartItem(cart, product, req.getQuantity(), product.getPrice(), color);
            cartItemRepository.save(newItem);
        }

        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return mapToCartDTO(items);
    }

    @Transactional
    public CartDTO updateCartItem(Long userId, Long productId, UpdateCartItemRequest req) {
        Cart cart = getOrCreateCart(userId);

        CartItem item = cartItemRepository.findByCartIdAndProductId(cart.getId(), productId)
                .orElseThrow(() -> new IllegalArgumentException("Sản phẩm không có trong giỏ hàng"));

        Product product = item.getProduct();
        if (req.getQuantity() > product.getStock()) {
            throw new IllegalArgumentException("Số lượng tồn kho không đủ (chỉ còn " + product.getStock() + ")");
        }

        item.setQuantity(req.getQuantity());
        item.setUnitPrice(product.getPrice());

        if (req.getColorId() != null) {
            ProductColor color = product.getColors().stream()
                    .filter(c -> c.getId().equals(req.getColorId()))
                    .findFirst()
                    .orElse(null);
            item.setColor(color);
        }

        cartItemRepository.save(item);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return mapToCartDTO(items);
    }

    @Transactional
    public CartDTO removeCartItem(Long userId, Long productId) {
        Cart cart = getOrCreateCart(userId);
        cartItemRepository.deleteByCartIdAndProductId(cart.getId(), productId);
        List<CartItem> items = cartItemRepository.findByCartId(cart.getId());
        return mapToCartDTO(items);
    }

    private CartDTO mapToCartDTO(List<CartItem> items) {
        List<CartDTO.CartItemDTO> dtoList = new ArrayList<>();
        for (CartItem item : items) {
            Product p = item.getProduct();
            CartDTO.CartItemDTO dto = new CartDTO.CartItemDTO();
            dto.setProductId(p.getId());
            dto.setProductName(p.getName());
            dto.setProductSlug(p.getSlug());
            dto.setQuantity(item.getQuantity());
            dto.setUnitPrice(p.getPrice()); // giá thực tế hiện hành
            dto.setTotalPrice(p.getPrice().multiply(java.math.BigDecimal.valueOf(item.getQuantity())));

            if (!p.getImages().isEmpty()) {
                dto.setImageUrl(p.getImages().get(0).getUrl());
            }

            if (item.getColor() != null) {
                dto.setColorId(item.getColor().getId());
                dto.setColorName(item.getColor().getName());
            }

            dtoList.add(dto);
        }
        return new CartDTO(dtoList);
    }
}

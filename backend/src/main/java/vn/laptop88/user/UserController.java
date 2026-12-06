package vn.laptop88.user;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import vn.laptop88.auth.dto.UserDTO;
import vn.laptop88.common.ApiResponse;
import vn.laptop88.order.OrderRepository;
import vn.laptop88.security.UserPrincipal;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
public class UserController {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;

    public UserController(UserRepository userRepository, OrderRepository orderRepository) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
    }

    @GetMapping("/api/users/me")
    public ResponseEntity<ApiResponse<UserDTO>> getCurrentUser(@AuthenticationPrincipal UserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).body(ApiResponse.error("UNAUTHORIZED", "Chưa đăng nhập", List.of()));
        }

        User user = userRepository.findById(principal.getId())
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy thông tin tài khoản"));

        UserDTO dto = UserDTO.fromEntity(user);
        orderRepository.findFirstByUserIdOrderByOrderDateDescIdDesc(user.getId())
                .map(order -> extractAddressFromCustomerInfo(order.getCustomerInfo()))
                .filter(addr -> addr != null && !addr.isBlank())
                .ifPresent(dto::setAddress);

        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    private String extractAddressFromCustomerInfo(String customerInfo) {
        if (customerInfo == null || customerInfo.isBlank()) {
            return null;
        }
        String[] parts = customerInfo.split(" - ", 3);
        if (parts.length < 3) {
            return null;
        }
        String address = parts[2].trim();
        return address.isEmpty() ? null : address;
    }

    @GetMapping("/api/admin/users")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAdminUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("id").descending());
        Page<User> userPage = userRepository.findAll(pageable);

        Map<String, Object> data = new HashMap<>();
        data.put("items", userPage.getContent().stream().map(UserDTO::fromEntity).toList());
        data.put("page", userPage.getNumber());
        data.put("size", userPage.getSize());
        data.put("totalItems", userPage.getTotalElements());
        data.put("totalPages", userPage.getTotalPages());

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PatchMapping("/api/admin/users/{id}/status")
    public ResponseEntity<ApiResponse<UserDTO>> toggleUserStatus(@PathVariable Long id,
                                                                 @RequestBody Map<String, String> body) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Không tìm thấy người dùng với ID: " + id));

        String newStatus = body.get("status");
        if (newStatus == null || !(newStatus.equals("ACTIVE") || newStatus.equals("LOCKED"))) {
            throw new IllegalArgumentException("Trạng thái không hợp lệ. Chỉ chấp nhận ACTIVE hoặc LOCKED");
        }
        {
            user.setStatus(newStatus);
            userRepository.save(user);
        }

        return ResponseEntity.ok(ApiResponse.ok(UserDTO.fromEntity(user), "Cập nhật trạng thái người dùng thành công"));
    }
}

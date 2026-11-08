package vn.laptop88.auth;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.laptop88.auth.dto.AuthResponse;
import vn.laptop88.auth.dto.LoginRequest;
import vn.laptop88.auth.dto.RegisterRequest;
import vn.laptop88.auth.dto.UserDTO;
import vn.laptop88.cart.Cart;
import vn.laptop88.cart.CartRepository;
import vn.laptop88.security.JwtService;
import vn.laptop88.user.User;
import vn.laptop88.user.UserRepository;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       CartRepository cartRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email đã được sử dụng bởi tài khoản khác");
        }

        User user = new User();
        user.setFullName(request.getFullName().trim());
        user.setEmail(request.getEmail().trim().toLowerCase());
        user.setPhone(request.getPhone() != null ? request.getPhone().trim() : null);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        user.setRole("CUSTOMER");
        user.setStatus("ACTIVE");

        User savedUser = userRepository.save(user);

        // Khởi tạo giỏ hàng rỗng cho người dùng
        if (!cartRepository.existsByUserId(savedUser.getId())) {
            cartRepository.save(new Cart(savedUser));
        }

        String token = jwtService.generateToken(savedUser);
        setAuthCookie(response, token, 86400);

        return new AuthResponse(token, UserDTO.fromEntity(savedUser));
    }

    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        User user = userRepository.findByEmail(request.getEmail().trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Email hoặc mật khẩu không chính xác"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Email hoặc mật khẩu không chính xác");
        }

        if ("LOCKED".equalsIgnoreCase(user.getStatus())) {
            throw new IllegalStateException("Tài khoản đã bị khóa. Vui lòng liên hệ ban quản trị.");
        }

        String token = jwtService.generateToken(user);
        setAuthCookie(response, token, 86400);

        return new AuthResponse(token, UserDTO.fromEntity(user));
    }

    public void logout(HttpServletResponse response) {
        setAuthCookie(response, "", 0);
    }

    private void setAuthCookie(HttpServletResponse response, String token, long maxAgeSeconds) {
        ResponseCookie cookie = ResponseCookie.from("access_token", token)
                .httpOnly(true)
                .secure(false) // true in production with HTTPS
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite("Lax")
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }
}

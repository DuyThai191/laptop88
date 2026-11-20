package vn.laptop88.auth;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import vn.laptop88.cart.Cart;
import vn.laptop88.cart.CartRepository;
import vn.laptop88.user.User;
import vn.laptop88.user.UserRepository;

@Component
public class AdminInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminInitializer(UserRepository userRepository,
                            CartRepository cartRepository,
                            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        try {
            userRepository.findByEmail("admin@laptop88.vn").ifPresentOrElse(
                admin -> {
                    if (!passwordEncoder.matches("12345678", admin.getPasswordHash())) {
                        admin.setPasswordHash(passwordEncoder.encode("12345678"));
                        admin.setStatus("ACTIVE");
                        admin.setRole("ADMIN");
                        userRepository.save(admin);
                    }
                    if (!cartRepository.existsByUserId(admin.getId())) {
                        cartRepository.save(new Cart(admin));
                    }
                },
                () -> {
                    User admin = new User(
                        "Quản Trị Viên Laptop88",
                        "02471069999",
                        "admin@laptop88.vn",
                        passwordEncoder.encode("12345678"),
                        "ADMIN"
                    );
                    User saved = userRepository.save(admin);
                    cartRepository.save(new Cart(saved));
                }
            );

            // Cập nhật cả mật khẩu cho tài khoản khách hàng mẫu khachhang@gmail.com và customer@laptop88.vn
            for (String email : java.util.List.of("khachhang@gmail.com", "customer@laptop88.vn")) {
                userRepository.findByEmail(email).ifPresent(customer -> {
                    if (!passwordEncoder.matches("12345678", customer.getPasswordHash())) {
                        customer.setPasswordHash(passwordEncoder.encode("12345678"));
                        userRepository.save(customer);
                    }
                    if (!cartRepository.existsByUserId(customer.getId())) {
                        cartRepository.save(new Cart(customer));
                    }
                });
            }
        } catch (Exception e) {
            // Không làm gián đoạn luồng khởi động
        }
    }
}

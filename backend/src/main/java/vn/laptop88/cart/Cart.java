package vn.laptop88.cart;

import jakarta.persistence.*;
import lombok.*;
import vn.laptop88.user.User;

@Entity
@Table(name = "GioHang")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maGH")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maKH", nullable = false, unique = true)
    private User user;

    public Cart(User user) {
        this.user = user;
    }
}

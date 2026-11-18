package vn.laptop88.cart;

import jakarta.persistence.*;
import vn.laptop88.user.User;

@Entity
@Table(name = "GioHang")
<<<<<<< Updated upstream
=======
@Data
@NoArgsConstructor(access = AccessLevel.PROTECTED)
@AllArgsConstructor
@Builder
>>>>>>> Stashed changes
public class Cart {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "maGH")
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "maKH", nullable = false, unique = true)
    private User user;

    public Cart() {
    }

    public Cart(Long id, User user) {
        this.id = id;
        this.user = user;
    }

    public Cart(User user) {
        this.user = user;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}

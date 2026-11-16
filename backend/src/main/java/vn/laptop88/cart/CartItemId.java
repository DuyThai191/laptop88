package vn.laptop88.cart;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.io.Serializable;

@Embeddable
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EqualsAndHashCode
public class CartItemId implements Serializable {

    @Column(name = "maGH")
    private Long cartId;

    @Column(name = "maSanPham")
    private Long productId;
}

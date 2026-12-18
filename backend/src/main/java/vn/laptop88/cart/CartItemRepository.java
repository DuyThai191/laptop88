package vn.laptop88.cart;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CartItemRepository extends JpaRepository<CartItem, CartItemId> {

    @Query("SELECT ci FROM CartItem ci JOIN FETCH ci.color c JOIN FETCH c.product WHERE ci.cart.id = :cartId")
    List<CartItem> findByCartId(@Param("cartId") Long cartId);

    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.id = :cartId AND ci.color.id = :colorId")
    Optional<CartItem> findByCartIdAndColorId(@Param("cartId") Long cartId, @Param("colorId") Long colorId);

    @Query("SELECT ci FROM CartItem ci WHERE ci.cart.id = :cartId AND ci.color.product.id = :productId")
    List<CartItem> findByCartIdAndProductId(@Param("cartId") Long cartId, @Param("productId") Long productId);

    @Modifying
    @Query("DELETE FROM CartItem ci WHERE ci.cart.id = :cartId AND ci.color.id = :colorId")
    void deleteByCartIdAndColorId(@Param("cartId") Long cartId, @Param("colorId") Long colorId);

    @Modifying
    @Query("DELETE FROM CartItem ci WHERE ci.cart.id = :cartId")
    void deleteByCartId(@Param("cartId") Long cartId);
}

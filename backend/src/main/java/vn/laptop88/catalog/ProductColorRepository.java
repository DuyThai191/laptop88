package vn.laptop88.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductColorRepository extends JpaRepository<ProductColor, Long> {

    List<ProductColor> findByProductIdOrderByIdAsc(Long productId);

    Optional<ProductColor> findByIdAndProductId(Long id, Long productId);

    @Modifying
    @Query("UPDATE ProductColor c SET c.stock = c.stock - :qty WHERE c.id = :id AND c.stock >= :qty AND c.product.status = 'ACTIVE'")
    int reserveStock(@Param("id") Long id, @Param("qty") Integer qty);

    @Modifying
    @Query("UPDATE ProductColor c SET c.stock = c.stock + :qty WHERE c.id = :id")
    int releaseStock(@Param("id") Long id, @Param("qty") Integer qty);

    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi WHERE oi.color.id = :colorId")
    boolean existsInOrders(@Param("colorId") Long colorId);

    @Query("SELECT COUNT(ci) > 0 FROM CartItem ci WHERE ci.color.id = :colorId")
    boolean existsInCarts(@Param("colorId") Long colorId);
}

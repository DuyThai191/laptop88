package vn.laptop88.order;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByCode(String code);
    Optional<Order> findFirstByUserIdOrderByOrderDateDescIdDesc(Long userId);
    Page<Order> findByUserId(Long userId, Pageable pageable);
    Page<Order> findByUserIdAndStatus(Long userId, String status, Pageable pageable);
    Page<Order> findByStatus(String status, Pageable pageable);
    long count();

    @Query("SELECT DISTINCT o FROM Order o LEFT JOIN FETCH o.items WHERE o.status = :status AND o.orderDate >= :start AND o.orderDate <= :end ORDER BY o.orderDate ASC")
    List<Order> findByStatusAndOrderDateBetween(
            @Param("status") String status,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end
    );

    @Query("SELECT DISTINCT o FROM Order o " +
           "WHERE o.status = 'Chờ thanh toán' AND o.orderDate < :cutoff " +
           "AND EXISTS (SELECT pt FROM PaymentTransaction pt JOIN pt.paymentMethod pm WHERE pt.order = o AND UPPER(pm.name) <> 'COD') " +
           "AND NOT EXISTS (SELECT pt2 FROM PaymentTransaction pt2 WHERE pt2.order = o AND pt2.status = 'Thành công')")
    List<Order> findOverduePendingOnlineOrders(@Param("cutoff") LocalDateTime cutoff);
}

package vn.laptop88.promotion;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PromotionRepository extends JpaRepository<Promotion, Long> {
    List<Promotion> findByEndDateAfterOrderByStartDateDesc(LocalDateTime now);

    @Query("SELECT DISTINCT p FROM Promotion p LEFT JOIN FETCH p.products ORDER BY p.id DESC")
    List<Promotion> findAllWithProducts();
}

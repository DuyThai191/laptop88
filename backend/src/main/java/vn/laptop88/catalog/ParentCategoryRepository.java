package vn.laptop88.catalog;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ParentCategoryRepository extends JpaRepository<ParentCategory, Long> {
    @Query("SELECT DISTINCT pc FROM ParentCategory pc LEFT JOIN FETCH pc.categories ORDER BY pc.id")
    List<ParentCategory> findAllWithCategories();
}

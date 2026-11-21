package vn.laptop88.catalog;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {
    Optional<Product> findBySlug(String slug);

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.status = 'ACTIVE' ORDER BY p.brand")
    List<String> findDistinctBrands();

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.status = 'ACTIVE' AND p.category.id = :categoryId ORDER BY p.brand")
    List<String> findDistinctBrandsByCategoryId(@Param("categoryId") Long categoryId);

    @Query("SELECT DISTINCT p.brand FROM Product p WHERE p.status = 'ACTIVE' AND p.category.parentCategory.id = :parentCategoryId ORDER BY p.brand")
    List<String> findDistinctBrandsByParentCategoryId(@Param("parentCategoryId") Long parentCategoryId);

    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock - :qty WHERE p.id = :id AND p.stock >= :qty AND p.status = 'ACTIVE'")
    int reserveStock(@Param("id") Long id, @Param("qty") Integer qty);

    @Modifying
    @Query("UPDATE Product p SET p.stock = p.stock + :qty WHERE p.id = :id")
    int releaseStock(@Param("id") Long id, @Param("qty") Integer qty);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.category.id = :categoryId")
    long countByCategoryId(@Param("categoryId") Long categoryId);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.category.parentCategory.id = :parentId")
    long countByParentCategoryId(@Param("parentId") Long parentId);

    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi WHERE oi.product.id = :productId")
    boolean existsInOrders(@Param("productId") Long productId);

    @Query("SELECT COUNT(ci) > 0 FROM CartItem ci WHERE ci.product.id = :productId")
    boolean existsInCarts(@Param("productId") Long productId);

    @Query("SELECT p FROM Product p JOIN FETCH p.category c JOIN FETCH c.parentCategory WHERE p.status = 'ACTIVE'")
    List<Product> findAllActiveWithCategory();

    @Query("SELECT p FROM Product p JOIN FETCH p.category c JOIN FETCH c.parentCategory WHERE p.id IN :ids")
    List<Product> findAllByIdWithCategory(@Param("ids") List<Long> ids);
}

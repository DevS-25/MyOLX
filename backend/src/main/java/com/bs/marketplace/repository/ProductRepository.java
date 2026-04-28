package com.bs.marketplace.repository;

import com.bs.marketplace.model.Product;
import com.bs.marketplace.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    Page<Product> findBySoldFalse(Pageable pageable);

    Page<Product> findByCategoryAndSoldFalse(String category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.sold = false AND " +
           "(LOWER(p.title) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           " LOWER(p.description) LIKE LOWER(CONCAT('%',:q,'%')))")
    Page<Product> search(@Param("q") String query, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.sold = false AND " +
           "p.category = :category AND " +
           "(LOWER(p.title) LIKE LOWER(CONCAT('%',:q,'%')) OR " +
           " LOWER(p.description) LIKE LOWER(CONCAT('%',:q,'%')))")
    Page<Product> searchByCategory(@Param("q") String query,
                                   @Param("category") String category,
                                   Pageable pageable);

    List<Product> findBySeller(User seller);
}

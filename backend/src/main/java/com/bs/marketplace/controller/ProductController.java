package com.bs.marketplace.controller;

import com.bs.marketplace.dto.ProductRequest;
import com.bs.marketplace.model.Order;
import com.bs.marketplace.model.Product;
import com.bs.marketplace.model.User;
import com.bs.marketplace.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // ------------------------------------------------------------------
    //  Public endpoints
    // ------------------------------------------------------------------

    @GetMapping
    public ResponseEntity<Page<Product>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        return ResponseEntity.ok(productService.list(q, category, page, size));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Product> get(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getById(id));
    }

    // ------------------------------------------------------------------
    //  Seller endpoints  (require ROLE_SELLER i.e. sellerVerified = true)
    // ------------------------------------------------------------------

    @PostMapping
    public ResponseEntity<Product> create(
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ProductRequest req) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.create(user.getId(), req));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Product> update(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @Valid @RequestBody ProductRequest req) {

        return ResponseEntity.ok(productService.update(id, user.getId(), req));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        productService.delete(id, user.getId());
        return ResponseEntity.noContent().build();
    }

    // ------------------------------------------------------------------
    //  Buyer endpoints
    // ------------------------------------------------------------------

    @PostMapping("/{id}/order")
    public ResponseEntity<Order> placeOrder(
            @PathVariable Long id,
            @AuthenticationPrincipal User user) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(productService.placeOrder(id, user.getId()));
    }
}

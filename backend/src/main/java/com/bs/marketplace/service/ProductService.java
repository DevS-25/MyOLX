package com.bs.marketplace.service;

import com.bs.marketplace.dto.ProductRequest;
import com.bs.marketplace.model.Order;
import com.bs.marketplace.model.Product;
import com.bs.marketplace.model.User;
import com.bs.marketplace.repository.OrderRepository;
import com.bs.marketplace.repository.ProductRepository;
import com.bs.marketplace.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final OrderRepository   orderRepository;
    private final UserRepository    userRepository;

    // -----------------------------------------------------------------------
    //  Browse / search
    // -----------------------------------------------------------------------

    public Page<Product> list(String query, String category, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());

        boolean hasQuery    = query    != null && !query.isBlank();
        boolean hasCategory = category != null && !category.isBlank();

        if (hasQuery && hasCategory) return productRepository.searchByCategory(query, category, pageable);
        if (hasQuery)               return productRepository.search(query, pageable);
        if (hasCategory)            return productRepository.findByCategoryAndSoldFalse(category, pageable);
        return productRepository.findBySoldFalse(pageable);
    }

    public Product getById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }

    // -----------------------------------------------------------------------
    //  Seller actions
    // -----------------------------------------------------------------------

    @Transactional
    public Product create(Long sellerId, ProductRequest req) {
        User seller = findUser(sellerId);
        if (!seller.isSellerVerified()) {
            throw new IllegalStateException("Seller Aadhaar verification required");
        }

        Product product = Product.builder()
                .title(req.getTitle())
                .description(req.getDescription())
                .price(req.getPrice())
                .category(req.getCategory())
                .images(req.getImages() != null ? req.getImages() : List.of())
                .location(req.getLocation())
                .seller(seller)
                .build();

        return productRepository.save(product);
    }

    @Transactional
    public Product update(Long productId, Long requesterId, ProductRequest req) {
        Product product = getById(productId);
        assertOwner(product, requesterId);

        product.setTitle(req.getTitle());
        product.setDescription(req.getDescription());
        product.setPrice(req.getPrice());
        product.setCategory(req.getCategory());
        product.setLocation(req.getLocation());
        if (req.getImages() != null) product.setImages(req.getImages());

        return productRepository.save(product);
    }

    @Transactional
    public void delete(Long productId, Long requesterId) {
        Product product = getById(productId);
        assertOwner(product, requesterId);
        productRepository.delete(product);
    }

    // -----------------------------------------------------------------------
    //  Buyer actions
    // -----------------------------------------------------------------------

    @Transactional
    public Order placeOrder(Long productId, Long buyerId) {
        Product product = getById(productId);

        if (product.isSold()) {
            throw new IllegalStateException("Product is already sold");
        }
        if (product.getSeller().getId().equals(buyerId)) {
            throw new IllegalStateException("You cannot buy your own listing");
        }

        User buyer = findUser(buyerId);

        Order order = Order.builder()
                .product(product)
                .buyer(buyer)
                .seller(product.getSeller())
                .build();

        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, Long requesterId, Order.OrderStatus status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        boolean isBuyer  = order.getBuyer().getId().equals(requesterId);
        boolean isSeller = order.getSeller().getId().equals(requesterId);

        if (!isBuyer && !isSeller) {
            throw new SecurityException("Not authorized");
        }

        order.setStatus(status);

        if (status == Order.OrderStatus.COMPLETED) {
            order.getProduct().setSold(true);
            productRepository.save(order.getProduct());
        }

        return orderRepository.save(order);
    }

    // -----------------------------------------------------------------------
    //  User-specific listings
    // -----------------------------------------------------------------------

    public List<Product> getMyListings(Long userId) {
        return productRepository.findBySeller(findUser(userId));
    }

    public List<Order> getMyBuyingOrders(Long userId) {
        return orderRepository.findByBuyerOrderByCreatedAtDesc(findUser(userId));
    }

    public List<Order> getMySellingOrders(Long userId) {
        return orderRepository.findBySellerOrderByCreatedAtDesc(findUser(userId));
    }

    // -----------------------------------------------------------------------

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    private void assertOwner(Product product, Long userId) {
        if (!product.getSeller().getId().equals(userId)) {
            throw new SecurityException("You don't own this listing");
        }
    }
}

package com.bs.marketplace.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String googleId;

    @Column(unique = true, nullable = false)
    private String email;

    private String name;

    private String picture;

    /** True once Aadhaar OTP has been verified — required to list items for sale */
    @Column(nullable = false)
    private boolean sellerVerified = false;

    /**
     * SHA-256 hash of the Aadhaar number — we NEVER store the raw number.
     * Format stored: hex(SHA-256(aadhaarNumber))
     */
    private String aadhaarHash;

    @CreationTimestamp
    private LocalDateTime createdAt;
}

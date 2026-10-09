package com.smartlb.adminservice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "organizations")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Organization extends BaseEntity {

    @Column(name = "name", nullable = false, unique = true)
    private String name;

    @Column(name = "slug", nullable = false, unique = true)
    private String slug;

    @Column(name = "company_email")
    private String companyEmail;

    @Column(name = "website")
    private String website;

    @Column(name = "country")
    private String country;

    @Column(name = "timezone")
    private String timezone;

    @Column(name = "subscription_type")
    @Builder.Default
    private String subscriptionType = "FREE";

    @Column(name = "status", nullable = false)
    @Builder.Default
    private String status = "ACTIVE";
}

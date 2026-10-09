package com.smartlb.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class OrganizationDto {
    private UUID id;
    private String name;
    private String slug;
    private String plan;
    private boolean isActive;
    private String contactEmail;
    private String website;
    private String country;
    private String timezone;
    private String status;
    private Instant createdAt;
    private Instant updatedAt;
}

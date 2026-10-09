package com.smartlb.adminservice.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateOrganizationRequest {

    @NotBlank(message = "Organization name is required")
    private String name;

    @NotBlank(message = "Slug is required")
    private String slug;

    @Builder.Default
    private String plan = "FREE";

    @Email(message = "Valid contact email is required")
    private String contactEmail;

    @Builder.Default
    private Integer maxWebsites = 3;

    @Builder.Default
    private Integer maxBackendServers = 5;

    @Builder.Default
    private Long monthlyRequestLimit = 100000L;
}

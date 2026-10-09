package com.smartlb.autoscalingservice.dto;

import jakarta.validation.constraints.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CreateScalingPolicyRequest {

    @NotNull(message = "Organization ID is required")
    private UUID organizationId;

    @NotNull(message = "Website ID is required")
    private UUID websiteId;

    @NotBlank(message = "Policy name is required")
    private String policyName;

    @Min(value = 1, message = "Minimum servers must be at least 1")
    @Builder.Default
    private Integer minServers = 1;

    @Min(value = 1, message = "Maximum servers must be at least 1")
    @Builder.Default
    private Integer maxServers = 5;

    @DecimalMin(value = "0.0") @DecimalMax(value = "100.0")
    private Double cpuThreshold;

    @DecimalMin(value = "0.0") @DecimalMax(value = "100.0")
    private Double memoryThreshold;

    @Min(0)
    private Integer latencyThreshold;

    @Min(0)
    private Integer requestsThreshold;

    @Builder.Default
    private Integer cooldownPeriodSeconds = 300;

    @Builder.Default
    private Boolean enabled = true;
}

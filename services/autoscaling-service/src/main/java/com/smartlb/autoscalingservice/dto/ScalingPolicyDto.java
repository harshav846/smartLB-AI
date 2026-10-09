package com.smartlb.autoscalingservice.dto;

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
public class ScalingPolicyDto {
    private UUID id;
    private UUID organizationId;
    private UUID websiteId;
    private String policyName;
    private Integer minServers;
    private Integer maxServers;
    private Double cpuThreshold;
    private Double memoryThreshold;
    private Integer latencyThreshold;
    private Integer requestsThreshold;
    private Integer cooldownPeriodSeconds;
    private Boolean enabled;
    private Instant createdAt;
    private Instant updatedAt;
}

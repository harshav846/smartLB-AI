package com.smartlb.autoscalingservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ScalingDecisionRequest {
    private UUID websiteId;
    private UUID organizationId;
    private Double currentCpuUsage;
    private Double currentMemoryUsage;
    private Integer currentLatencyMs;
    private Integer currentRequestsPerMinute;
    private Integer currentServerCount;
}

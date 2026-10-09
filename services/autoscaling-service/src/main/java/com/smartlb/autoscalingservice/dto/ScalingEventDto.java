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
public class ScalingEventDto {
    private UUID id;
    private UUID policyId;
    private UUID websiteId;
    private String eventType;
    private Integer previousServerCount;
    private Integer newServerCount;
    private String triggerReason;
    private String executionStatus;
    private Integer executionTimeMs;
    private Instant eventTimestamp;
}

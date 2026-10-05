package com.smartlb.monitoringservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * DTO returned for a single health check record.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HealthCheckDto {
    private UUID id;
    private UUID serverId;
    private String status;
    private Integer latencyMs;
    private BigDecimal cpuUsage;
    private BigDecimal memoryUsage;
    private BigDecimal diskUsage;
    private String healthReason;
    private Instant checkedAt;
}

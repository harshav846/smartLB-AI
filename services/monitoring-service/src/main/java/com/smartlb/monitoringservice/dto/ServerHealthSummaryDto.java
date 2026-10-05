package com.smartlb.monitoringservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

/**
 * Aggregated health dashboard summary for a backend server.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ServerHealthSummaryDto {
    private UUID serverId;
    private String currentStatus;
    private long totalChecks;
    private long healthyChecks;
    private long unhealthyChecks;
    private long degradedChecks;
    private BigDecimal availabilityPercent;
    private Double avgLatencyMs;
    private Double avgCpuUsage;
    private Double avgMemoryUsage;
}

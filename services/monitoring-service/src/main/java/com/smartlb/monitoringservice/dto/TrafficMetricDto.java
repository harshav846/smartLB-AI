package com.smartlb.monitoringservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * DTO returned for a single traffic metrics snapshot.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TrafficMetricDto {
    private UUID id;
    private UUID websiteId;
    private Integer requestsPerMinute;
    private Integer requestsPerHour;
    private BigDecimal averageLatency;
    private Integer peakRequests;
    private Long bandwidthUsed;
    private BigDecimal errorRate;
    private Integer activeConnections;
    private Instant metricTimestamp;
}

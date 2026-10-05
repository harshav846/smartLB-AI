package com.smartlb.monitoringservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Maps to traffic_metrics table — aggregated operational data per website.
 */
@Entity
@Table(name = "traffic_metrics")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TrafficMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "website_id", nullable = false)
    private UUID websiteId;

    @Column(name = "requests_per_minute", nullable = false)
    @Builder.Default
    private Integer requestsPerMinute = 0;

    @Column(name = "requests_per_hour", nullable = false)
    @Builder.Default
    private Integer requestsPerHour = 0;

    @Column(name = "average_latency", nullable = false, precision = 10, scale = 2)
    @Builder.Default
    private BigDecimal averageLatency = BigDecimal.ZERO;

    @Column(name = "peak_requests", nullable = false)
    @Builder.Default
    private Integer peakRequests = 0;

    @Column(name = "bandwidth_used", nullable = false)
    @Builder.Default
    private Long bandwidthUsed = 0L;

    @Column(name = "error_rate", nullable = false, precision = 5, scale = 2)
    @Builder.Default
    private BigDecimal errorRate = BigDecimal.ZERO;

    @Column(name = "active_connections", nullable = false)
    @Builder.Default
    private Integer activeConnections = 0;

    @Column(name = "metric_timestamp", nullable = false)
    @Builder.Default
    private Instant metricTimestamp = Instant.now();
}

package com.smartlb.monitoringservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

/**
 * Maps to health_checks table — stores the result of each health probe sent to a backend server.
 */
@Entity
@Table(name = "health_checks")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class HealthCheck {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "server_id", nullable = false)
    private UUID serverId;

    @Column(name = "status", nullable = false, length = 50)
    private String status;

    @Column(name = "latency_ms", nullable = false)
    private Integer latencyMs;

    @Column(name = "cpu_usage", nullable = false, precision = 5, scale = 2)
    private BigDecimal cpuUsage;

    @Column(name = "memory_usage", nullable = false, precision = 5, scale = 2)
    private BigDecimal memoryUsage;

    @Column(name = "disk_usage", nullable = false, precision = 5, scale = 2)
    private BigDecimal diskUsage;

    @Column(name = "health_reason", length = 500)
    private String healthReason;

    @Column(name = "checked_at", nullable = false)
    @Builder.Default
    private Instant checkedAt = Instant.now();
}

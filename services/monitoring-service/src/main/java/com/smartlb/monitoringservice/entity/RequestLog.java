package com.smartlb.monitoringservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

/**
 * Maps to request_logs table — individual HTTP request audit records.
 */
@Entity
@Table(name = "request_logs")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RequestLog {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "id", updatable = false, nullable = false)
    private UUID id;

    @Column(name = "website_id", nullable = false)
    private UUID websiteId;

    @Column(name = "backend_server_id")
    private UUID backendServerId;

    @Column(name = "client_ip", nullable = false, length = 45)
    private String clientIp;

    @Column(name = "http_method", nullable = false, length = 10)
    private String httpMethod;

    @Column(name = "url_path", nullable = false, columnDefinition = "TEXT")
    private String urlPath;

    @Column(name = "response_status", nullable = false)
    private Integer responseStatus;

    @Column(name = "response_time_ms", nullable = false)
    private Integer responseTimeMs;

    @Column(name = "load_balancing_algorithm_used", nullable = false, length = 50)
    private String loadBalancingAlgorithmUsed;

    @Column(name = "request_timestamp", nullable = false)
    @Builder.Default
    private Instant requestTimestamp = Instant.now();
}

package com.smartlb.monitoringservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

/**
 * DTO returned for a single request log entry.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RequestLogDto {
    private UUID id;
    private UUID websiteId;
    private UUID backendServerId;
    private String clientIp;
    private String httpMethod;
    private String urlPath;
    private Integer responseStatus;
    private Integer responseTimeMs;
    private String loadBalancingAlgorithmUsed;
    private Instant requestTimestamp;
}

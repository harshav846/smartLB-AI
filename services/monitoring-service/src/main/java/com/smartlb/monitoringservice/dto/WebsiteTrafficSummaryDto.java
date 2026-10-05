package com.smartlb.monitoringservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

/**
 * Aggregated traffic dashboard summary for a website.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WebsiteTrafficSummaryDto {
    private UUID websiteId;
    private Long totalRequests;
    private Double avgLatencyMs;
    private Integer peakRequestsPerMinute;
    private Double errorRatePercent;
    private Long totalBandwidthBytes;
    private String periodDescription;
}

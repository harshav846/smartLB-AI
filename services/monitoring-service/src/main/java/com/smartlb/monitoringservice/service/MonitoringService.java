package com.smartlb.monitoringservice.service;

import com.smartlb.monitoringservice.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

/**
 * Monitoring service — reads health check and traffic data for dashboards and alerting.
 */
public interface MonitoringService {

    // ─── Health Checks ────────────────────────────────────────────────────────

    /**
     * Return a paginated list of health checks for a given backend server.
     */
    Page<HealthCheckDto> getHealthChecks(UUID serverId, Pageable pageable);

    /**
     * Return the last N health checks for a backend server.
     */
    List<HealthCheckDto> getLatestHealthChecks(UUID serverId, int count);

    /**
     * Compute aggregated health statistics for a backend server over the last {@code hours} hours.
     */
    ServerHealthSummaryDto getServerHealthSummary(UUID serverId, int hours);

    // ─── Traffic Metrics ──────────────────────────────────────────────────────

    /**
     * Return the most recent traffic metrics snapshots for a website.
     */
    List<TrafficMetricDto> getTrafficMetrics(UUID websiteId, int limit);

    /**
     * Compute a summary of traffic for a website over the last {@code hours} hours.
     */
    WebsiteTrafficSummaryDto getTrafficSummary(UUID websiteId, int hours);

    // ─── Request Logs ─────────────────────────────────────────────────────────

    /**
     * Return a paginated list of recent request logs for a website.
     */
    Page<RequestLogDto> getRequestLogs(UUID websiteId, Pageable pageable);

    /**
     * Return a paginated list of recent request logs for a specific backend server.
     */
    Page<RequestLogDto> getRequestLogsByServer(UUID backendServerId, Pageable pageable);
}

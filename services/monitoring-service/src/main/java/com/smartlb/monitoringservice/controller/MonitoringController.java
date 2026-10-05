package com.smartlb.monitoringservice.controller;

import com.smartlb.monitoringservice.dto.*;
import com.smartlb.monitoringservice.service.MonitoringService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * REST API for monitoring dashboards — health checks, traffic metrics, and request logs.
 * All endpoints require authentication; tenants can only query their own resources via
 * organization-scoped IDs enforced at the gateway / downstream service layer.
 */
@RestController
@RequestMapping("/api/v1/monitoring")
@RequiredArgsConstructor
public class MonitoringController {

    private final MonitoringService monitoringService;

    // ─── Health Checks ────────────────────────────────────────────────────────

    /**
     * GET /api/v1/monitoring/servers/{serverId}/health-checks
     * Paginated health check history for a backend server.
     */
    @GetMapping("/servers/{serverId}/health-checks")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<Page<HealthCheckDto>> getHealthChecks(
            @PathVariable UUID serverId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {

        Page<HealthCheckDto> result = monitoringService.getHealthChecks(
                serverId,
                PageRequest.of(page, size, Sort.by("checkedAt").descending()));
        return ResponseEntity.ok(result);
    }

    /**
     * GET /api/v1/monitoring/servers/{serverId}/health-checks/latest?count=10
     * Latest N health checks for quick status panel.
     */
    @GetMapping("/servers/{serverId}/health-checks/latest")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<List<HealthCheckDto>> getLatestHealthChecks(
            @PathVariable UUID serverId,
            @RequestParam(defaultValue = "10") int count) {
        return ResponseEntity.ok(monitoringService.getLatestHealthChecks(serverId, count));
    }

    /**
     * GET /api/v1/monitoring/servers/{serverId}/health-summary?hours=24
     * Aggregated availability and latency statistics for a server.
     */
    @GetMapping("/servers/{serverId}/health-summary")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<ServerHealthSummaryDto> getHealthSummary(
            @PathVariable UUID serverId,
            @RequestParam(defaultValue = "24") int hours) {
        return ResponseEntity.ok(monitoringService.getServerHealthSummary(serverId, hours));
    }

    // ─── Traffic Metrics ──────────────────────────────────────────────────────

    /**
     * GET /api/v1/monitoring/websites/{websiteId}/metrics?limit=60
     * Recent traffic metric snapshots for time-series charts.
     */
    @GetMapping("/websites/{websiteId}/metrics")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<List<TrafficMetricDto>> getTrafficMetrics(
            @PathVariable UUID websiteId,
            @RequestParam(defaultValue = "60") int limit) {
        return ResponseEntity.ok(monitoringService.getTrafficMetrics(websiteId, limit));
    }

    /**
     * GET /api/v1/monitoring/websites/{websiteId}/traffic-summary?hours=24
     * Summarised traffic KPIs: total requests, error rate, peak RPM, avg latency.
     */
    @GetMapping("/websites/{websiteId}/traffic-summary")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<WebsiteTrafficSummaryDto> getTrafficSummary(
            @PathVariable UUID websiteId,
            @RequestParam(defaultValue = "24") int hours) {
        return ResponseEntity.ok(monitoringService.getTrafficSummary(websiteId, hours));
    }

    // ─── Request Logs ─────────────────────────────────────────────────────────

    /**
     * GET /api/v1/monitoring/websites/{websiteId}/logs
     * Paginated request log history for a website.
     */
    @GetMapping("/websites/{websiteId}/logs")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<Page<RequestLogDto>> getRequestLogs(
            @PathVariable UUID websiteId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(monitoringService.getRequestLogs(
                websiteId, PageRequest.of(page, size)));
    }

    /**
     * GET /api/v1/monitoring/servers/{serverId}/logs
     * Paginated request log history for a specific backend server.
     */
    @GetMapping("/servers/{serverId}/logs")
    @PreAuthorize("hasAnyRole('ORG_ADMIN', 'OPERATOR', 'VIEWER', 'SUPER_ADMIN')")
    public ResponseEntity<Page<RequestLogDto>> getRequestLogsByServer(
            @PathVariable UUID serverId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "50") int size) {
        return ResponseEntity.ok(monitoringService.getRequestLogsByServer(
                serverId, PageRequest.of(page, size)));
    }
}

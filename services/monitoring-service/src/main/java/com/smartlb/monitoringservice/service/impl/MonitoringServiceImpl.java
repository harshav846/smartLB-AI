package com.smartlb.monitoringservice.service.impl;

import com.smartlb.monitoringservice.dto.*;
import com.smartlb.monitoringservice.entity.HealthCheck;
import com.smartlb.monitoringservice.entity.RequestLog;
import com.smartlb.monitoringservice.entity.TrafficMetric;
import com.smartlb.monitoringservice.repository.HealthCheckRepository;
import com.smartlb.monitoringservice.repository.RequestLogRepository;
import com.smartlb.monitoringservice.repository.TrafficMetricRepository;
import com.smartlb.monitoringservice.service.MonitoringService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.OptionalDouble;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class MonitoringServiceImpl implements MonitoringService {

    private final HealthCheckRepository healthCheckRepository;
    private final TrafficMetricRepository trafficMetricRepository;
    private final RequestLogRepository requestLogRepository;

    // ─── Health Checks ────────────────────────────────────────────────────────

    @Override
    public Page<HealthCheckDto> getHealthChecks(UUID serverId, Pageable pageable) {
        log.debug("Fetching health checks for server {}, page {}", serverId, pageable);
        return healthCheckRepository.findByServerIdOrderByCheckedAtDesc(serverId, pageable)
                .map(this::toHealthCheckDto);
    }

    @Override
    public List<HealthCheckDto> getLatestHealthChecks(UUID serverId, int count) {
        log.debug("Fetching latest {} health checks for server {}", count, serverId);
        return healthCheckRepository
                .findLatestForServer(serverId, PageRequest.of(0, count))
                .stream()
                .map(this::toHealthCheckDto)
                .collect(Collectors.toList());
    }

    @Override
    public ServerHealthSummaryDto getServerHealthSummary(UUID serverId, int hours) {
        Instant since = Instant.now().minus(hours, ChronoUnit.HOURS);
        List<HealthCheck> checks = healthCheckRepository.findByServerIdSince(serverId, since);

        long total     = checks.size();
        long healthy   = checks.stream().filter(c -> "HEALTHY".equals(c.getStatus())).count();
        long unhealthy = checks.stream().filter(c -> "UNHEALTHY".equals(c.getStatus())).count();
        long degraded  = checks.stream().filter(c -> "DEGRADED".equals(c.getStatus())).count();

        BigDecimal availability = total == 0 ? BigDecimal.ZERO :
                BigDecimal.valueOf(healthy * 100.0 / total).setScale(2, RoundingMode.HALF_UP);

        OptionalDouble avgLatency = checks.stream().mapToInt(HealthCheck::getLatencyMs).average();
        OptionalDouble avgCpu     = checks.stream().mapToDouble(c -> c.getCpuUsage().doubleValue()).average();
        OptionalDouble avgMem     = checks.stream().mapToDouble(c -> c.getMemoryUsage().doubleValue()).average();

        // Determine current status from the most recent check
        String currentStatus = checks.isEmpty() ? "UNKNOWN" : checks.get(0).getStatus();

        return ServerHealthSummaryDto.builder()
                .serverId(serverId)
                .currentStatus(currentStatus)
                .totalChecks(total)
                .healthyChecks(healthy)
                .unhealthyChecks(unhealthy)
                .degradedChecks(degraded)
                .availabilityPercent(availability)
                .avgLatencyMs(avgLatency.isPresent() ? avgLatency.getAsDouble() : null)
                .avgCpuUsage(avgCpu.isPresent() ? avgCpu.getAsDouble() : null)
                .avgMemoryUsage(avgMem.isPresent() ? avgMem.getAsDouble() : null)
                .build();
    }

    // ─── Traffic Metrics ──────────────────────────────────────────────────────

    @Override
    public List<TrafficMetricDto> getTrafficMetrics(UUID websiteId, int limit) {
        log.debug("Fetching traffic metrics for website {}, limit {}", websiteId, limit);
        return trafficMetricRepository
                .findByWebsiteIdOrderByMetricTimestampDesc(websiteId, PageRequest.of(0, limit))
                .stream()
                .map(this::toTrafficMetricDto)
                .collect(Collectors.toList());
    }

    @Override
    public WebsiteTrafficSummaryDto getTrafficSummary(UUID websiteId, int hours) {
        Instant since = Instant.now().minus(hours, ChronoUnit.HOURS);
        String periodDesc = "Last " + hours + " hour" + (hours == 1 ? "" : "s");

        Long totalRequests   = trafficMetricRepository.totalRequestsSince(websiteId, since).orElse(0L);
        Double avgLatency    = trafficMetricRepository.avgLatencySince(websiteId, since).orElse(0.0);
        Integer peakRequests = trafficMetricRepository.peakRequestsSince(websiteId, since).orElse(0);

        // Calculate error rate from request_logs
        long totalLoggedReqs = requestLogRepository.countRequestsSince(websiteId, since);
        long errorReqs       = requestLogRepository.countErrorsSince(websiteId, since);
        double errorRatePct  = totalLoggedReqs == 0 ? 0.0 : (errorReqs * 100.0 / totalLoggedReqs);

        // Aggregate bandwidth from traffic_metrics
        List<TrafficMetric> metrics = trafficMetricRepository.findByWebsiteIdSince(websiteId, since);
        long totalBandwidth  = metrics.stream().mapToLong(TrafficMetric::getBandwidthUsed).sum();

        return WebsiteTrafficSummaryDto.builder()
                .websiteId(websiteId)
                .totalRequests(totalRequests)
                .avgLatencyMs(avgLatency)
                .peakRequestsPerMinute(peakRequests)
                .errorRatePercent(errorRatePct)
                .totalBandwidthBytes(totalBandwidth)
                .periodDescription(periodDesc)
                .build();
    }

    // ─── Request Logs ─────────────────────────────────────────────────────────

    @Override
    public Page<RequestLogDto> getRequestLogs(UUID websiteId, Pageable pageable) {
        log.debug("Fetching request logs for website {}", websiteId);
        return requestLogRepository
                .findByWebsiteIdOrderByRequestTimestampDesc(websiteId, pageable)
                .map(this::toRequestLogDto);
    }

    @Override
    public Page<RequestLogDto> getRequestLogsByServer(UUID backendServerId, Pageable pageable) {
        log.debug("Fetching request logs for backend server {}", backendServerId);
        return requestLogRepository
                .findByBackendServerIdOrderByRequestTimestampDesc(backendServerId, pageable)
                .map(this::toRequestLogDto);
    }

    // ─── Mappers ──────────────────────────────────────────────────────────────

    private HealthCheckDto toHealthCheckDto(HealthCheck hc) {
        return HealthCheckDto.builder()
                .id(hc.getId())
                .serverId(hc.getServerId())
                .status(hc.getStatus())
                .latencyMs(hc.getLatencyMs())
                .cpuUsage(hc.getCpuUsage())
                .memoryUsage(hc.getMemoryUsage())
                .diskUsage(hc.getDiskUsage())
                .healthReason(hc.getHealthReason())
                .checkedAt(hc.getCheckedAt())
                .build();
    }

    private TrafficMetricDto toTrafficMetricDto(TrafficMetric tm) {
        return TrafficMetricDto.builder()
                .id(tm.getId())
                .websiteId(tm.getWebsiteId())
                .requestsPerMinute(tm.getRequestsPerMinute())
                .requestsPerHour(tm.getRequestsPerHour())
                .averageLatency(tm.getAverageLatency())
                .peakRequests(tm.getPeakRequests())
                .bandwidthUsed(tm.getBandwidthUsed())
                .errorRate(tm.getErrorRate())
                .activeConnections(tm.getActiveConnections())
                .metricTimestamp(tm.getMetricTimestamp())
                .build();
    }

    private RequestLogDto toRequestLogDto(RequestLog rl) {
        return RequestLogDto.builder()
                .id(rl.getId())
                .websiteId(rl.getWebsiteId())
                .backendServerId(rl.getBackendServerId())
                .clientIp(rl.getClientIp())
                .httpMethod(rl.getHttpMethod())
                .urlPath(rl.getUrlPath())
                .responseStatus(rl.getResponseStatus())
                .responseTimeMs(rl.getResponseTimeMs())
                .loadBalancingAlgorithmUsed(rl.getLoadBalancingAlgorithmUsed())
                .requestTimestamp(rl.getRequestTimestamp())
                .build();
    }
}

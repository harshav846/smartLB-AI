package com.smartlb.autoscalingservice.service.impl;

import com.smartlb.autoscalingservice.dto.*;
import com.smartlb.autoscalingservice.entity.ScalingEvent;
import com.smartlb.autoscalingservice.entity.ScalingPolicy;
import com.smartlb.autoscalingservice.repository.ScalingEventRepository;
import com.smartlb.autoscalingservice.repository.ScalingPolicyRepository;
import com.smartlb.autoscalingservice.service.ScalingPolicyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ScalingPolicyServiceImpl implements ScalingPolicyService {

    private final ScalingPolicyRepository scalingPolicyRepository;
    private final ScalingEventRepository scalingEventRepository;

    @Override
    @Transactional
    public ScalingPolicyDto createPolicy(CreateScalingPolicyRequest request) {
        ScalingPolicy policy = ScalingPolicy.builder()
                .organizationId(request.getOrganizationId())
                .websiteId(request.getWebsiteId())
                .policyName(request.getPolicyName())
                .minServers(request.getMinServers())
                .maxServers(request.getMaxServers())
                .cpuThreshold(request.getCpuThreshold())
                .memoryThreshold(request.getMemoryThreshold())
                .latencyThreshold(request.getLatencyThreshold())
                .requestsThreshold(request.getRequestsThreshold())
                .cooldownPeriodSeconds(request.getCooldownPeriodSeconds())
                .enabled(request.getEnabled())
                .build();
        return mapPolicyToDto(scalingPolicyRepository.save(policy));
    }

    @Override
    @Transactional(readOnly = true)
    public ScalingPolicyDto getPolicyById(UUID id) {
        return scalingPolicyRepository.findById(id)
                .map(this::mapPolicyToDto)
                .orElseThrow(() -> new RuntimeException("Scaling policy not found: " + id));
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ScalingPolicyDto> getPoliciesByOrganization(UUID organizationId, Pageable pageable) {
        return scalingPolicyRepository.findByOrganizationId(organizationId, pageable).map(this::mapPolicyToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ScalingPolicyDto> getPoliciesByWebsite(UUID websiteId, Pageable pageable) {
        return scalingPolicyRepository.findByWebsiteId(websiteId, pageable).map(this::mapPolicyToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScalingPolicyDto> getActivePoliciesForWebsite(UUID websiteId) {
        return scalingPolicyRepository.findByWebsiteIdAndEnabledTrue(websiteId)
                .stream().map(this::mapPolicyToDto).toList();
    }

    @Override
    @Transactional
    public ScalingPolicyDto updatePolicy(UUID id, CreateScalingPolicyRequest request) {
        ScalingPolicy policy = scalingPolicyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scaling policy not found: " + id));

        policy.setPolicyName(request.getPolicyName());
        policy.setMinServers(request.getMinServers());
        policy.setMaxServers(request.getMaxServers());
        policy.setCpuThreshold(request.getCpuThreshold());
        policy.setMemoryThreshold(request.getMemoryThreshold());
        policy.setLatencyThreshold(request.getLatencyThreshold());
        policy.setRequestsThreshold(request.getRequestsThreshold());
        policy.setCooldownPeriodSeconds(request.getCooldownPeriodSeconds());
        policy.setEnabled(request.getEnabled());

        return mapPolicyToDto(scalingPolicyRepository.save(policy));
    }

    @Override
    @Transactional
    public void enablePolicy(UUID id) {
        ScalingPolicy policy = scalingPolicyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scaling policy not found: " + id));
        policy.setEnabled(true);
        scalingPolicyRepository.save(policy);
    }

    @Override
    @Transactional
    public void disablePolicy(UUID id) {
        ScalingPolicy policy = scalingPolicyRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Scaling policy not found: " + id));
        policy.setEnabled(false);
        scalingPolicyRepository.save(policy);
    }

    @Override
    @Transactional
    public void deletePolicy(UUID id) {
        scalingPolicyRepository.deleteById(id);
    }

    @Override
    @Transactional
    public ScalingEventDto evaluateAndScale(ScalingDecisionRequest request) {
        List<ScalingPolicy> activePolicies = scalingPolicyRepository
                .findByWebsiteIdAndEnabledTrue(request.getWebsiteId());

        if (activePolicies.isEmpty()) {
            log.info("No active scaling policies for website {}", request.getWebsiteId());
            return null;
        }

        ScalingPolicy policy = activePolicies.get(0);
        String decision = determineScalingDecision(policy, request);

        if (decision == null) {
            log.info("No scaling action needed for website {}", request.getWebsiteId());
            return null;
        }

        int newCount = "SCALE_UP".equals(decision)
                ? Math.min(request.getCurrentServerCount() + 1, policy.getMaxServers())
                : Math.max(request.getCurrentServerCount() - 1, policy.getMinServers());

        if (newCount == request.getCurrentServerCount()) {
            log.info("Already at boundary ({}) for website {}", newCount, request.getWebsiteId());
            return null;
        }

        String reason = buildReason(decision, request, policy);
        long start = System.currentTimeMillis();

        ScalingEvent event = ScalingEvent.builder()
                .policyId(policy.getId())
                .websiteId(request.getWebsiteId())
                .eventType(decision)
                .previousServerCount(request.getCurrentServerCount())
                .newServerCount(newCount)
                .triggerReason(reason)
                .executionStatus("SUCCESS")
                .executionTimeMs((int) (System.currentTimeMillis() - start))
                .build();

        ScalingEvent saved = scalingEventRepository.save(event);
        log.info("Scaling event recorded: {} website={} {} -> {}", decision, request.getWebsiteId(),
                request.getCurrentServerCount(), newCount);
        return mapEventToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ScalingEventDto> getScalingEventsByWebsite(UUID websiteId, Pageable pageable) {
        return scalingEventRepository.findByWebsiteId(websiteId, pageable).map(this::mapEventToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ScalingEventDto> getRecentScalingEvents(UUID websiteId) {
        return scalingEventRepository.findTop10ByWebsiteIdOrderByEventTimestampDesc(websiteId)
                .stream().map(this::mapEventToDto).toList();
    }

    // ---- Private helpers ----

    private String determineScalingDecision(ScalingPolicy policy, ScalingDecisionRequest req) {
        boolean shouldScaleUp = false;
        boolean shouldScaleDown = true;

        if (policy.getCpuThreshold() != null && req.getCurrentCpuUsage() != null) {
            if (req.getCurrentCpuUsage() >= policy.getCpuThreshold()) shouldScaleUp = true;
            if (req.getCurrentCpuUsage() >= policy.getCpuThreshold() * 0.7) shouldScaleDown = false;
        }
        if (policy.getMemoryThreshold() != null && req.getCurrentMemoryUsage() != null) {
            if (req.getCurrentMemoryUsage() >= policy.getMemoryThreshold()) shouldScaleUp = true;
            if (req.getCurrentMemoryUsage() >= policy.getMemoryThreshold() * 0.7) shouldScaleDown = false;
        }
        if (policy.getLatencyThreshold() != null && req.getCurrentLatencyMs() != null) {
            if (req.getCurrentLatencyMs() >= policy.getLatencyThreshold()) shouldScaleUp = true;
            if (req.getCurrentLatencyMs() >= policy.getLatencyThreshold() * 0.7) shouldScaleDown = false;
        }
        if (policy.getRequestsThreshold() != null && req.getCurrentRequestsPerMinute() != null) {
            if (req.getCurrentRequestsPerMinute() >= policy.getRequestsThreshold()) shouldScaleUp = true;
            if (req.getCurrentRequestsPerMinute() >= policy.getRequestsThreshold() * 0.7) shouldScaleDown = false;
        }

        if (shouldScaleUp && req.getCurrentServerCount() < policy.getMaxServers()) return "SCALE_UP";
        if (shouldScaleDown && req.getCurrentServerCount() > policy.getMinServers()) return "SCALE_DOWN";
        return null;
    }

    private String buildReason(String decision, ScalingDecisionRequest req, ScalingPolicy policy) {
        return String.format("%s triggered: cpu=%.1f%%, mem=%.1f%%, latency=%dms, rpm=%d (policy: %s)",
                decision,
                req.getCurrentCpuUsage() != null ? req.getCurrentCpuUsage() : 0.0,
                req.getCurrentMemoryUsage() != null ? req.getCurrentMemoryUsage() : 0.0,
                req.getCurrentLatencyMs() != null ? req.getCurrentLatencyMs() : 0,
                req.getCurrentRequestsPerMinute() != null ? req.getCurrentRequestsPerMinute() : 0,
                policy.getPolicyName());
    }

    private ScalingPolicyDto mapPolicyToDto(ScalingPolicy p) {
        return ScalingPolicyDto.builder()
                .id(p.getId())
                .organizationId(p.getOrganizationId())
                .websiteId(p.getWebsiteId())
                .policyName(p.getPolicyName())
                .minServers(p.getMinServers())
                .maxServers(p.getMaxServers())
                .cpuThreshold(p.getCpuThreshold())
                .memoryThreshold(p.getMemoryThreshold())
                .latencyThreshold(p.getLatencyThreshold())
                .requestsThreshold(p.getRequestsThreshold())
                .cooldownPeriodSeconds(p.getCooldownPeriodSeconds())
                .enabled(p.getEnabled())
                .createdAt(p.getCreatedAt())
                .updatedAt(p.getUpdatedAt())
                .build();
    }

    private ScalingEventDto mapEventToDto(ScalingEvent e) {
        return ScalingEventDto.builder()
                .id(e.getId())
                .policyId(e.getPolicyId())
                .websiteId(e.getWebsiteId())
                .eventType(e.getEventType())
                .previousServerCount(e.getPreviousServerCount())
                .newServerCount(e.getNewServerCount())
                .triggerReason(e.getTriggerReason())
                .executionStatus(e.getExecutionStatus())
                .executionTimeMs(e.getExecutionTimeMs())
                .eventTimestamp(e.getEventTimestamp())
                .build();
    }
}

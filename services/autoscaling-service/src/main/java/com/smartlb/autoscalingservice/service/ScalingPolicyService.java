package com.smartlb.autoscalingservice.service;

import com.smartlb.autoscalingservice.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface ScalingPolicyService {
    ScalingPolicyDto createPolicy(CreateScalingPolicyRequest request);
    ScalingPolicyDto getPolicyById(UUID id);
    Page<ScalingPolicyDto> getPoliciesByOrganization(UUID organizationId, Pageable pageable);
    Page<ScalingPolicyDto> getPoliciesByWebsite(UUID websiteId, Pageable pageable);
    List<ScalingPolicyDto> getActivePoliciesForWebsite(UUID websiteId);
    ScalingPolicyDto updatePolicy(UUID id, CreateScalingPolicyRequest request);
    void enablePolicy(UUID id);
    void disablePolicy(UUID id);
    void deletePolicy(UUID id);

    // Core autoscaling decision engine
    ScalingEventDto evaluateAndScale(ScalingDecisionRequest request);
    Page<ScalingEventDto> getScalingEventsByWebsite(UUID websiteId, Pageable pageable);
    List<ScalingEventDto> getRecentScalingEvents(UUID websiteId);
}

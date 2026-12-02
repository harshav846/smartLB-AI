package com.smartlb.autoscalingservice.controller;

import com.smartlb.autoscalingservice.dto.*;
import com.smartlb.autoscalingservice.service.ScalingPolicyService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/autoscaling/policies")
@RequiredArgsConstructor
public class ScalingPolicyController {

    private final ScalingPolicyService scalingPolicyService;

    @PostMapping
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'OPERATOR')")
    public ResponseEntity<ApiResponse<ScalingPolicyDto>> createPolicy(
            @Valid @RequestBody CreateScalingPolicyRequest request) {
        ScalingPolicyDto created = scalingPolicyService.createPolicy(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Scaling policy created"));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ScalingPolicyDto>> getById(@PathVariable UUID id) {
        return ResponseEntity.ok(ApiResponse.success(scalingPolicyService.getPolicyById(id), "Policy retrieved"));
    }

    @GetMapping("/organization/{orgId}")
    public ResponseEntity<ApiResponse<Page<ScalingPolicyDto>>> getByOrganization(
            @PathVariable UUID orgId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(
                scalingPolicyService.getPoliciesByOrganization(orgId, pageable), "Policies retrieved"));
    }

    @GetMapping("/website/{websiteId}")
    public ResponseEntity<ApiResponse<Page<ScalingPolicyDto>>> getByWebsite(
            @PathVariable UUID websiteId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(ApiResponse.success(
                scalingPolicyService.getPoliciesByWebsite(websiteId, pageable), "Policies retrieved"));
    }

    @GetMapping("/website/{websiteId}/active")
    public ResponseEntity<ApiResponse<List<ScalingPolicyDto>>> getActivePolicies(@PathVariable UUID websiteId) {
        return ResponseEntity.ok(ApiResponse.success(
                scalingPolicyService.getActivePoliciesForWebsite(websiteId), "Active policies retrieved"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'OPERATOR')")
    public ResponseEntity<ApiResponse<ScalingPolicyDto>> updatePolicy(
            @PathVariable UUID id,
            @Valid @RequestBody CreateScalingPolicyRequest request) {
        return ResponseEntity.ok(ApiResponse.success(scalingPolicyService.updatePolicy(id, request), "Policy updated"));
    }

    @PatchMapping("/{id}/enable")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'OPERATOR')")
    public ResponseEntity<ApiResponse<Void>> enable(@PathVariable UUID id) {
        scalingPolicyService.enablePolicy(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Policy enabled"));
    }

    @PatchMapping("/{id}/disable")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN', 'OPERATOR')")
    public ResponseEntity<ApiResponse<Void>> disable(@PathVariable UUID id) {
        scalingPolicyService.disablePolicy(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Policy disabled"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN', 'ORG_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deletePolicy(@PathVariable UUID id) {
        scalingPolicyService.deletePolicy(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Policy deleted"));
    }
}

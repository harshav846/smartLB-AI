package com.smartlb.autoscalingservice.controller;

import com.smartlb.autoscalingservice.dto.*;
import com.smartlb.autoscalingservice.service.ScalingPolicyService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/autoscaling/events")
@RequiredArgsConstructor
public class ScalingEventController {

    private final ScalingPolicyService scalingPolicyService;

    /**
     * Core autoscaling evaluation endpoint.
     * Called by the load balancer or monitoring service with current metrics.
     * Returns a scaling event if a decision was made, null if no action needed.
     */
    @PostMapping("/evaluate")
    public ResponseEntity<ApiResponse<ScalingEventDto>> evaluate(@RequestBody ScalingDecisionRequest request) {
        ScalingEventDto event = scalingPolicyService.evaluateAndScale(request);
        if (event == null) {
            return ResponseEntity.ok(ApiResponse.success(null, "No scaling action required"));
        }
        return ResponseEntity.ok(ApiResponse.success(event, "Scaling decision executed: " + event.getEventType()));
    }

    @GetMapping("/website/{websiteId}")
    public ResponseEntity<ApiResponse<Page<ScalingEventDto>>> getEventsByWebsite(
            @PathVariable UUID websiteId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("eventTimestamp").descending());
        return ResponseEntity.ok(ApiResponse.success(
                scalingPolicyService.getScalingEventsByWebsite(websiteId, pageable), "Events retrieved"));
    }

    @GetMapping("/website/{websiteId}/recent")
    public ResponseEntity<ApiResponse<List<ScalingEventDto>>> getRecentEvents(@PathVariable UUID websiteId) {
        return ResponseEntity.ok(ApiResponse.success(
                scalingPolicyService.getRecentScalingEvents(websiteId), "Recent events retrieved"));
    }
}

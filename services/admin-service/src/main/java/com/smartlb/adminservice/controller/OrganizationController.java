package com.smartlb.adminservice.controller;

import com.smartlb.adminservice.dto.ApiResponse;
import com.smartlb.adminservice.dto.CreateOrganizationRequest;
import com.smartlb.adminservice.dto.OrganizationDto;
import com.smartlb.adminservice.service.OrganizationService;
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
@RequestMapping("/api/v1/admin/organizations")
@RequiredArgsConstructor
public class OrganizationController {

    private final OrganizationService organizationService;

    @PostMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<OrganizationDto>> createOrganization(
            @Valid @RequestBody CreateOrganizationRequest request) {
        OrganizationDto created = organizationService.createOrganization(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(created, "Organization created successfully"));
    }

    @GetMapping
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Page<OrganizationDto>>> getAllOrganizations(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<OrganizationDto> orgs = organizationService.getAllOrganizations(pageable);
        return ResponseEntity.ok(ApiResponse.success(orgs, "Organizations retrieved"));
    }

    @GetMapping("/active")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<List<OrganizationDto>>> getActiveOrganizations() {
        List<OrganizationDto> orgs = organizationService.getActiveOrganizations();
        return ResponseEntity.ok(ApiResponse.success(orgs, "Active organizations retrieved"));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<OrganizationDto>> getById(@PathVariable UUID id) {
        OrganizationDto org = organizationService.getOrganizationById(id);
        return ResponseEntity.ok(ApiResponse.success(org, "Organization retrieved"));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<OrganizationDto>> getBySlug(@PathVariable String slug) {
        OrganizationDto org = organizationService.getOrganizationBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success(org, "Organization retrieved"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<OrganizationDto>> updateOrganization(
            @PathVariable UUID id,
            @Valid @RequestBody CreateOrganizationRequest request) {
        OrganizationDto updated = organizationService.updateOrganization(id, request);
        return ResponseEntity.ok(ApiResponse.success(updated, "Organization updated"));
    }

    @PatchMapping("/{id}/deactivate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deactivate(@PathVariable UUID id) {
        organizationService.deactivateOrganization(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Organization deactivated"));
    }

    @PatchMapping("/{id}/activate")
    @PreAuthorize("hasRole('SUPER_ADMIN')")
    public ResponseEntity<ApiResponse<Void>> activate(@PathVariable UUID id) {
        organizationService.activateOrganization(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Organization activated"));
    }
}

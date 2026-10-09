package com.smartlb.adminservice.service;

import com.smartlb.adminservice.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface OrganizationService {
    OrganizationDto createOrganization(CreateOrganizationRequest request);
    OrganizationDto getOrganizationById(UUID id);
    OrganizationDto getOrganizationBySlug(String slug);
    Page<OrganizationDto> getAllOrganizations(Pageable pageable);
    OrganizationDto updateOrganization(UUID id, CreateOrganizationRequest request);
    void deactivateOrganization(UUID id);
    void activateOrganization(UUID id);
    List<OrganizationDto> getActiveOrganizations();
}

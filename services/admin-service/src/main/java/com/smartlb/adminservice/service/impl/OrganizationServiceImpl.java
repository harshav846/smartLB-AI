package com.smartlb.adminservice.service.impl;

import com.smartlb.adminservice.dto.CreateOrganizationRequest;
import com.smartlb.adminservice.dto.OrganizationDto;
import com.smartlb.adminservice.entity.Organization;
import com.smartlb.adminservice.repository.OrganizationRepository;
import com.smartlb.adminservice.service.OrganizationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class OrganizationServiceImpl implements OrganizationService {

    private final OrganizationRepository organizationRepository;

    @Override
    @Transactional
    public OrganizationDto createOrganization(CreateOrganizationRequest request) {
        Organization org = Organization.builder()
                .name(request.getName())
                .slug(request.getSlug())
                .companyEmail(request.getContactEmail())
                .subscriptionType(request.getPlan() != null ? request.getPlan() : "FREE")
                .status("ACTIVE")
                .build();

        Organization saved = organizationRepository.save(org);
        log.info("Organization created: name={}, slug={}", saved.getName(), saved.getSlug());
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public OrganizationDto getOrganizationById(UUID id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organization not found: " + id));
        return mapToDto(org);
    }

    @Override
    @Transactional(readOnly = true)
    public OrganizationDto getOrganizationBySlug(String slug) {
        Organization org = organizationRepository.findBySlug(slug)
                .orElseThrow(() -> new RuntimeException("Organization not found: " + slug));
        return mapToDto(org);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<OrganizationDto> getAllOrganizations(Pageable pageable) {
        return organizationRepository.findAll(pageable).map(this::mapToDto);
    }

    @Override
    @Transactional
    public OrganizationDto updateOrganization(UUID id, CreateOrganizationRequest request) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organization not found: " + id));
        org.setName(request.getName());
        org.setSlug(request.getSlug());
        org.setCompanyEmail(request.getContactEmail());
        if (request.getPlan() != null) {
            org.setSubscriptionType(request.getPlan());
        }
        return mapToDto(organizationRepository.save(org));
    }

    @Override
    @Transactional
    public void deactivateOrganization(UUID id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organization not found: " + id));
        org.setStatus("INACTIVE");
        organizationRepository.save(org);
        log.info("Organization deactivated: {}", id);
    }

    @Override
    @Transactional
    public void activateOrganization(UUID id) {
        Organization org = organizationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Organization not found: " + id));
        org.setStatus("ACTIVE");
        organizationRepository.save(org);
        log.info("Organization activated: {}", id);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrganizationDto> getActiveOrganizations() {
        return organizationRepository.findByStatus("ACTIVE").stream().map(this::mapToDto).toList();
    }

    private OrganizationDto mapToDto(Organization org) {
        return OrganizationDto.builder()
                .id(org.getId())
                .name(org.getName())
                .slug(org.getSlug())
                .plan(org.getSubscriptionType())
                .status(org.getStatus())
                .isActive("ACTIVE".equals(org.getStatus()))
                .contactEmail(org.getCompanyEmail())
                .website(org.getWebsite())
                .country(org.getCountry())
                .timezone(org.getTimezone())
                .createdAt(org.getCreatedAt())
                .updatedAt(org.getUpdatedAt())
                .build();
    }
}

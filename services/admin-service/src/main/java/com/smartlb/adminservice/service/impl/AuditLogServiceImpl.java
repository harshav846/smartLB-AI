package com.smartlb.adminservice.service.impl;

import com.smartlb.adminservice.dto.AuditLogDto;
import com.smartlb.adminservice.dto.CreateAuditLogRequest;
import com.smartlb.adminservice.entity.AuditLog;
import com.smartlb.adminservice.repository.AuditLogRepository;
import com.smartlb.adminservice.service.AuditLogService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;

    @Override
    @Transactional
    public AuditLogDto createAuditLog(CreateAuditLogRequest request) {
        AuditLog auditLog = AuditLog.builder()
                .actorUserId(request.getUserId())
                .organizationId(request.getOrganizationId())
                .action(request.getAction())
                .entityType(request.getResourceType())
                .entityId(request.getResourceId() != null ? UUID.fromString(request.getResourceId()) : null)
                .ipAddress(request.getIpAddress())
                .success(true)
                .metadata(request.getDetails())
                .build();

        AuditLog saved = auditLogRepository.save(auditLog);
        log.info("Audit log created: action={}, entityType={}", request.getAction(), request.getResourceType());
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AuditLogDto> getAuditLogs(Pageable pageable) {
        return auditLogRepository.findAll(pageable).map(this::mapToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AuditLogDto> getAuditLogsByOrganization(UUID organizationId, Pageable pageable) {
        return auditLogRepository.findByOrganizationId(organizationId, pageable).map(this::mapToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<AuditLogDto> getAuditLogsByUser(UUID userId, Pageable pageable) {
        return auditLogRepository.findByActorUserId(userId, pageable).map(this::mapToDto);
    }

    private AuditLogDto mapToDto(AuditLog a) {
        return AuditLogDto.builder()
                .id(a.getId())
                .actorUserId(a.getActorUserId())
                .organizationId(a.getOrganizationId())
                .action(a.getAction())
                .entityType(a.getEntityType())
                .entityId(a.getEntityId())
                .ipAddress(a.getIpAddress())
                .timestamp(a.getTimestamp())
                .success(a.getSuccess())
                .metadata(a.getMetadata())
                .build();
    }
}

package com.smartlb.adminservice.service;

import com.smartlb.adminservice.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.UUID;

public interface AuditLogService {
    AuditLogDto createAuditLog(CreateAuditLogRequest request);
    Page<AuditLogDto> getAuditLogs(Pageable pageable);
    Page<AuditLogDto> getAuditLogsByOrganization(UUID organizationId, Pageable pageable);
    Page<AuditLogDto> getAuditLogsByUser(UUID userId, Pageable pageable);
}

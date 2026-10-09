package com.smartlb.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuditLogDto {
    private UUID id;
    private UUID actorUserId;
    private UUID organizationId;
    private String action;
    private String entityType;
    private UUID entityId;
    private String ipAddress;
    private Instant timestamp;
    private Boolean success;
    private String metadata;
}

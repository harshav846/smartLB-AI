package com.smartlb.adminservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationDto {
    private UUID id;
    private String notificationType;
    private String title;
    private String message;
    private String severity;
    private boolean isRead;
    private LocalDateTime readAt;
    private UUID organizationId;
    private UUID userId;
    private LocalDateTime createdAt;
}

package com.smartlb.adminservice.service.impl;

import com.smartlb.adminservice.dto.NotificationDto;
import com.smartlb.adminservice.dto.NotificationRequest;
import com.smartlb.adminservice.entity.Notification;
import com.smartlb.adminservice.repository.NotificationRepository;
import com.smartlb.adminservice.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class NotificationServiceImpl implements NotificationService {

    private final NotificationRepository notificationRepository;

    @Override
    @Transactional
    public NotificationDto createNotification(NotificationRequest request) {
        Notification notification = Notification.builder()
                .organizationId(request.getOrganizationId())
                .userId(request.getUserId())
                .notificationType(request.getNotificationType())
                .title(request.getTitle())
                .message(request.getMessage())
                .severity(request.getSeverity())
                .isRead(false)
                .build();

        Notification saved = notificationRepository.save(notification);
        log.info("Notification created: type={}, title={}", request.getNotificationType(), request.getTitle());
        return mapToDto(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<NotificationDto> getNotificationsByUser(UUID userId, Pageable pageable) {
        return notificationRepository.findByUserId(userId, pageable).map(this::mapToDto);
    }

    @Override
    @Transactional(readOnly = true)
    public List<NotificationDto> getUnreadNotifications(UUID userId) {
        return notificationRepository.findByUserIdAndIsReadFalse(userId)
                .stream().map(this::mapToDto).toList();
    }

    @Override
    @Transactional
    public NotificationDto markAsRead(UUID notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + notificationId));
        notification.setRead(true);
        notification.setReadAt(Instant.now());
        return mapToDto(notificationRepository.save(notification));
    }

    @Override
    @Transactional
    public void markAllAsRead(UUID userId) {
        List<Notification> unread = notificationRepository.findByUserIdAndIsReadFalse(userId);
        Instant now = Instant.now();
        unread.forEach(n -> {
            n.setRead(true);
            n.setReadAt(now);
        });
        notificationRepository.saveAll(unread);
    }

    @Override
    @Transactional(readOnly = true)
    public long countUnread(UUID userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    private NotificationDto mapToDto(Notification n) {
        return NotificationDto.builder()
                .id(n.getId())
                .notificationType(n.getNotificationType())
                .title(n.getTitle())
                .message(n.getMessage())
                .severity(n.getSeverity())
                .isRead(n.isRead())
                .readAt(n.getReadAt() != null ? LocalDateTime.ofInstant(n.getReadAt(), ZoneOffset.UTC) : null)
                .organizationId(n.getOrganizationId())
                .userId(n.getUserId())
                .createdAt(n.getCreatedAt() != null ? LocalDateTime.ofInstant(n.getCreatedAt(), ZoneOffset.UTC) : null)
                .build();
    }
}

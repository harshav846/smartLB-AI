package com.smartlb.adminservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "notifications")
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode(callSuper = true)
public class Notification extends BaseEntity {

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "notification_type", nullable = false, length = 50)
    private String notificationType;

    @Column(name = "title", nullable = false)
    private String title;

    @Column(name = "message", nullable = false, columnDefinition = "TEXT")
    private String message;

    @Column(name = "severity", nullable = false, length = 20)
    @Builder.Default
    private String severity = "INFO";

    @Column(name = "status", nullable = false, length = 20)
    @Builder.Default
    private String status = "UNREAD";

    @Column(name = "read_at")
    private Instant readAt;

    public boolean isRead() {
        return "READ".equalsIgnoreCase(this.status);
    }

    public void setRead(boolean read) {
        this.status = read ? "READ" : "UNREAD";
    }

    public static class NotificationBuilder {
        public NotificationBuilder isRead(boolean read) {
            this.status$value = read ? "READ" : "UNREAD";
            this.status$set = true;
            return this;
        }
    }
}

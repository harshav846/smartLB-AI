package com.smartlb.autoscalingservice.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "scaling_events")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScalingEvent {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(updatable = false, nullable = false)
    private UUID id;

    @Column(name = "policy_id", nullable = false)
    private UUID policyId;

    @Column(name = "website_id", nullable = false)
    private UUID websiteId;

    @Column(name = "event_type", nullable = false, length = 50)
    private String eventType; // SCALE_UP or SCALE_DOWN

    @Column(name = "previous_server_count", nullable = false)
    private Integer previousServerCount;

    @Column(name = "new_server_count", nullable = false)
    private Integer newServerCount;

    @Column(name = "trigger_reason", nullable = false, length = 500)
    private String triggerReason;

    @Column(name = "execution_status", nullable = false, length = 50)
    @Builder.Default
    private String executionStatus = "SUCCESS";

    @Column(name = "execution_time_ms", nullable = false)
    @Builder.Default
    private Integer executionTimeMs = 0;

    @CreationTimestamp
    @Column(name = "event_timestamp", nullable = false, updatable = false)
    private Instant eventTimestamp;
}

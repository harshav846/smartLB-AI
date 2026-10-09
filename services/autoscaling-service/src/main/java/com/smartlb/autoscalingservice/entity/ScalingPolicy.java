package com.smartlb.autoscalingservice.entity;

import jakarta.persistence.*;
import lombok.*;

import java.util.UUID;

@Entity
@Table(name = "scaling_policies")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ScalingPolicy extends BaseEntity {

    @Column(name = "organization_id", nullable = false)
    private UUID organizationId;

    @Column(name = "website_id", nullable = false)
    private UUID websiteId;

    @Column(name = "policy_name", nullable = false, length = 150)
    private String policyName;

    @Column(name = "min_servers", nullable = false)
    @Builder.Default
    private Integer minServers = 1;

    @Column(name = "max_servers", nullable = false)
    @Builder.Default
    private Integer maxServers = 5;

    @Column(name = "cpu_threshold")
    private Double cpuThreshold;

    @Column(name = "memory_threshold")
    private Double memoryThreshold;

    @Column(name = "latency_threshold")
    private Integer latencyThreshold;

    @Column(name = "requests_threshold")
    private Integer requestsThreshold;

    @Column(name = "cooldown_period_seconds", nullable = false)
    @Builder.Default
    private Integer cooldownPeriodSeconds = 300;

    @Column(name = "enabled", nullable = false)
    @Builder.Default
    private Boolean enabled = true;
}

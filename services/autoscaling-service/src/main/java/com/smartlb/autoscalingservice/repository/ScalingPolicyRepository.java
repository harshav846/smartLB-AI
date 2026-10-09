package com.smartlb.autoscalingservice.repository;

import com.smartlb.autoscalingservice.entity.ScalingPolicy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface ScalingPolicyRepository extends JpaRepository<ScalingPolicy, UUID> {
    List<ScalingPolicy> findByWebsiteIdAndEnabledTrue(UUID websiteId);
    Page<ScalingPolicy> findByOrganizationId(UUID organizationId, Pageable pageable);
    Page<ScalingPolicy> findByWebsiteId(UUID websiteId, Pageable pageable);
    Optional<ScalingPolicy> findByWebsiteIdAndPolicyName(UUID websiteId, String policyName);
    List<ScalingPolicy> findByEnabledTrue();
}

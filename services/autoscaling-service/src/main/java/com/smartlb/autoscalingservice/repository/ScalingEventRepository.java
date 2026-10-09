package com.smartlb.autoscalingservice.repository;

import com.smartlb.autoscalingservice.entity.ScalingEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ScalingEventRepository extends JpaRepository<ScalingEvent, UUID> {
    Page<ScalingEvent> findByPolicyId(UUID policyId, Pageable pageable);
    Page<ScalingEvent> findByWebsiteId(UUID websiteId, Pageable pageable);
    List<ScalingEvent> findTop10ByWebsiteIdOrderByEventTimestampDesc(UUID websiteId);
}

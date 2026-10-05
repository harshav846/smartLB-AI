package com.smartlb.monitoringservice.repository;

import com.smartlb.monitoringservice.entity.HealthCheck;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface HealthCheckRepository extends JpaRepository<HealthCheck, UUID> {

    Page<HealthCheck> findByServerIdOrderByCheckedAtDesc(UUID serverId, Pageable pageable);

    @Query("SELECT h FROM HealthCheck h WHERE h.serverId = :serverId AND h.checkedAt >= :since ORDER BY h.checkedAt DESC")
    List<HealthCheck> findByServerIdSince(@Param("serverId") UUID serverId, @Param("since") Instant since);

    @Query("SELECT h.status, COUNT(h) FROM HealthCheck h WHERE h.serverId = :serverId GROUP BY h.status")
    List<Object[]> countByStatusForServer(@Param("serverId") UUID serverId);

    @Query("SELECT h FROM HealthCheck h WHERE h.serverId = :serverId ORDER BY h.checkedAt DESC")
    List<HealthCheck> findLatestForServer(@Param("serverId") UUID serverId, Pageable pageable);

    long countByServerIdAndStatus(UUID serverId, String status);
}

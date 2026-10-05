package com.smartlb.monitoringservice.repository;

import com.smartlb.monitoringservice.entity.RequestLog;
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
public interface RequestLogRepository extends JpaRepository<RequestLog, UUID> {

    Page<RequestLog> findByWebsiteIdOrderByRequestTimestampDesc(UUID websiteId, Pageable pageable);

    @Query("SELECT r FROM RequestLog r WHERE r.websiteId = :websiteId AND r.requestTimestamp >= :since ORDER BY r.requestTimestamp DESC")
    List<RequestLog> findByWebsiteIdSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT COUNT(r) FROM RequestLog r WHERE r.websiteId = :websiteId AND r.responseStatus >= 400 AND r.requestTimestamp >= :since")
    long countErrorsSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT COUNT(r) FROM RequestLog r WHERE r.websiteId = :websiteId AND r.requestTimestamp >= :since")
    long countRequestsSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT AVG(r.responseTimeMs) FROM RequestLog r WHERE r.websiteId = :websiteId AND r.requestTimestamp >= :since")
    Double avgResponseTimeSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    Page<RequestLog> findByBackendServerIdOrderByRequestTimestampDesc(UUID backendServerId, Pageable pageable);
}

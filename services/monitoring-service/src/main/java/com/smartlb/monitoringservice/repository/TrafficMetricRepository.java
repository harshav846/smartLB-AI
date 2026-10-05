package com.smartlb.monitoringservice.repository;

import com.smartlb.monitoringservice.entity.TrafficMetric;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TrafficMetricRepository extends JpaRepository<TrafficMetric, UUID> {

    List<TrafficMetric> findByWebsiteIdOrderByMetricTimestampDesc(UUID websiteId, Pageable pageable);

    @Query("SELECT t FROM TrafficMetric t WHERE t.websiteId = :websiteId AND t.metricTimestamp >= :since ORDER BY t.metricTimestamp ASC")
    List<TrafficMetric> findByWebsiteIdSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT AVG(t.averageLatency) FROM TrafficMetric t WHERE t.websiteId = :websiteId AND t.metricTimestamp >= :since")
    Optional<Double> avgLatencySince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT SUM(t.requestsPerMinute) FROM TrafficMetric t WHERE t.websiteId = :websiteId AND t.metricTimestamp >= :since")
    Optional<Long> totalRequestsSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);

    @Query("SELECT MAX(t.peakRequests) FROM TrafficMetric t WHERE t.websiteId = :websiteId AND t.metricTimestamp >= :since")
    Optional<Integer> peakRequestsSince(@Param("websiteId") UUID websiteId, @Param("since") Instant since);
}

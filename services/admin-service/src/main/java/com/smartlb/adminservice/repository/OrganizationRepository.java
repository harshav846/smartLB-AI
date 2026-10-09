package com.smartlb.adminservice.repository;

import com.smartlb.adminservice.entity.Organization;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, UUID> {
    Optional<Organization> findBySlug(String slug);
    Optional<Organization> findByName(String name);
    Page<Organization> findByStatus(String status, Pageable pageable);
    List<Organization> findByStatus(String status);
    long countByStatus(String status);
}

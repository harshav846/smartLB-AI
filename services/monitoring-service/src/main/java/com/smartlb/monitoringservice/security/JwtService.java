package com.smartlb.monitoringservice.security;

import java.util.List;
import java.util.UUID;

/**
 * JWT validation and claims extraction contract — stateless token reader only.
 */
public interface JwtService {
    boolean validateToken(String token);
    UUID extractUserId(String token);
    UUID extractOrganizationId(String token);
    String extractEmail(String token);
    List<String> extractRoles(String token);
    boolean isTokenExpired(String token);
}

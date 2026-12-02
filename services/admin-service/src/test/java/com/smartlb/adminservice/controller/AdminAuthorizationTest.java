package com.smartlb.adminservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartlb.adminservice.dto.AuditLogDto;
import com.smartlb.adminservice.dto.NotificationDto;
import com.smartlb.adminservice.dto.NotificationRequest;
import com.smartlb.adminservice.dto.OrganizationDto;
import com.smartlb.adminservice.security.JwtAccessDeniedHandler;
import com.smartlb.adminservice.security.JwtAuthenticationEntryPoint;
import com.smartlb.adminservice.security.JwtAuthenticationFilter;
import com.smartlb.adminservice.security.JwtService;
import com.smartlb.adminservice.security.SecurityConfig;
import com.smartlb.adminservice.service.AuditLogService;
import com.smartlb.adminservice.service.NotificationService;
import com.smartlb.adminservice.service.OrganizationService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {
        OrganizationController.class,
        AuditLogController.class,
        NotificationController.class
})
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class
})
class AdminAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrganizationService organizationService;

    @MockBean
    private AuditLogService auditLogService;

    @MockBean
    private NotificationService notificationService;

    @MockBean
    private JwtService jwtService;

    private void stubToken(String token, UUID userId, UUID orgId, String role) {
        when(jwtService.validateToken(token)).thenReturn(true);
        when(jwtService.extractUserId(token)).thenReturn(userId);
        when(jwtService.extractOrganizationId(token)).thenReturn(orgId);
        when(jwtService.extractEmail(token)).thenReturn("user@smartlb.io");
        when(jwtService.extractRoles(token)).thenReturn(List.of(role));
    }

    @Test
    @DisplayName("GET /api/v1/admin/organizations/active allows SUPER_ADMIN and denies ORG_ADMIN")
    void organizationsActiveRequiresSuperAdmin() throws Exception {
        stubToken("super-token", UUID.randomUUID(), UUID.randomUUID(), "SUPER_ADMIN");
        stubToken("org-token", UUID.randomUUID(), UUID.randomUUID(), "ORG_ADMIN");
        when(organizationService.getActiveOrganizations()).thenReturn(List.<OrganizationDto>of());

        mockMvc.perform(get("/api/v1/admin/organizations/active")
                        .header("Authorization", "Bearer super-token"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/admin/organizations/active")
                        .header("Authorization", "Bearer org-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /api/v1/admin/audit-logs/user/{userId} evaluates principal.userId for self-access")
    void auditLogsByUserAllowsSelfAndSuperAdmin() throws Exception {
        UUID selfId = UUID.randomUUID();
        UUID otherId = UUID.randomUUID();
        UUID orgId = UUID.randomUUID();

        stubToken("self-viewer-token", selfId, orgId, "VIEWER");
        stubToken("super-token", otherId, orgId, "SUPER_ADMIN");

        when(auditLogService.getAuditLogsByUser(eq(selfId), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(), PageRequest.of(0, 20), 0));

        mockMvc.perform(get("/api/v1/admin/audit-logs/user/" + selfId)
                        .header("Authorization", "Bearer self-viewer-token"))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/v1/admin/audit-logs/user/" + otherId)
                        .header("Authorization", "Bearer self-viewer-token"))
                .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/v1/admin/audit-logs/user/" + selfId)
                        .header("Authorization", "Bearer super-token"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("POST /api/v1/admin/notifications allows SUPER_ADMIN and denies OPERATOR")
    void createNotificationRequiresSuperAdmin() throws Exception {
        stubToken("super-token", UUID.randomUUID(), UUID.randomUUID(), "SUPER_ADMIN");
        stubToken("operator-token", UUID.randomUUID(), UUID.randomUUID(), "OPERATOR");

        NotificationRequest request = NotificationRequest.builder()
                .notificationType("ALERT")
                .title("Test")
                .message("Test message")
                .build();

        when(notificationService.createNotification(any(NotificationRequest.class)))
                .thenReturn(NotificationDto.builder().title("Test").build());

        mockMvc.perform(post("/api/v1/admin/notifications")
                        .header("Authorization", "Bearer super-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated());

        mockMvc.perform(post("/api/v1/admin/notifications")
                        .header("Authorization", "Bearer operator-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }
}

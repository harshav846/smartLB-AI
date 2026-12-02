package com.smartlb.loadbalancerservice.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartlb.loadbalancerservice.algorithm.LoadBalancingAlgorithm;
import com.smartlb.loadbalancerservice.dto.request.ProxyRequest;
import com.smartlb.loadbalancerservice.dto.response.ProxyResponse;
import com.smartlb.loadbalancerservice.entity.ApplicationInstance;
import com.smartlb.loadbalancerservice.entity.HealthStatus;
import com.smartlb.loadbalancerservice.entity.InstanceStatus;
import com.smartlb.loadbalancerservice.security.JwtAccessDeniedHandler;
import com.smartlb.loadbalancerservice.security.JwtAuthenticationEntryPoint;
import com.smartlb.loadbalancerservice.security.JwtAuthenticationFilter;
import com.smartlb.loadbalancerservice.security.SecurityConfig;
import com.smartlb.loadbalancerservice.service.JwtService;
import com.smartlb.loadbalancerservice.service.TrafficProxyService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ProxyController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class
})
class ProxyControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private TrafficProxyService trafficProxyService;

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
    @DisplayName("POST /api/v1/proxy allows ORG_ADMIN from raw JWT role claim")
    void proxyAllowsOrgAdmin() throws Exception {
        UUID orgId = UUID.randomUUID();
        stubToken("org-admin-token", UUID.randomUUID(), orgId, "ORG_ADMIN");

        ProxyRequest request = new ProxyRequest();
        request.setMethod("GET");
        request.setPath("/api/health");

        ProxyResponse response = ProxyResponse.builder()
                .instanceId(UUID.randomUUID())
                .instanceName("srv-1")
                .targetUrl("http://10.0.0.1:8080/api/health")
                .httpStatus(200)
                .responseBody("{\"ok\":true}")
                .latencyMs(12)
                .algorithm(LoadBalancingAlgorithm.ROUND_ROBIN)
                .retried(false)
                .build();

        when(trafficProxyService.proxy(eq(orgId), eq("GET"), eq("/api/health"), any(), any(), any(), any()))
                .thenReturn(response);

        mockMvc.perform(post("/api/v1/proxy")
                        .header("Authorization", "Bearer org-admin-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.instanceName").value("srv-1"));
    }

    @Test
    @DisplayName("POST /api/v1/proxy denies read-only VIEWER role")
    void proxyDeniesViewer() throws Exception {
        stubToken("viewer-token", UUID.randomUUID(), UUID.randomUUID(), "VIEWER");

        ProxyRequest request = new ProxyRequest();
        request.setMethod("GET");
        request.setPath("/api/health");

        mockMvc.perform(post("/api/v1/proxy")
                        .header("Authorization", "Bearer viewer-token")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /api/v1/proxy/select allows VIEWER for dry-run inspection")
    void selectAllowsViewer() throws Exception {
        UUID orgId = UUID.randomUUID();
        stubToken("viewer-token", UUID.randomUUID(), orgId, "VIEWER");

        ApplicationInstance selected = ApplicationInstance.builder()
                .organizationId(orgId)
                .name("srv-1")
                .host("10.0.0.1")
                .port(8080)
                .baseUrl("http://10.0.0.1:8080")
                .status(InstanceStatus.ACTIVE)
                .healthStatus(HealthStatus.HEALTHY)
                .build();
        selected.setId(UUID.randomUUID());

        when(trafficProxyService.selectInstance(eq(orgId), any(), eq(LoadBalancingAlgorithm.ROUND_ROBIN)))
                .thenReturn(selected);

        mockMvc.perform(get("/api/v1/proxy/select")
                        .header("Authorization", "Bearer viewer-token"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.instanceName").value("srv-1"));
    }
}

package com.smartlb.autoscalingservice.controller;

import com.smartlb.autoscalingservice.security.JwtAccessDeniedHandler;
import com.smartlb.autoscalingservice.security.JwtAuthenticationEntryPoint;
import com.smartlb.autoscalingservice.security.JwtAuthenticationFilter;
import com.smartlb.autoscalingservice.security.JwtService;
import com.smartlb.autoscalingservice.security.SecurityConfig;
import com.smartlb.autoscalingservice.service.ScalingPolicyService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;
import java.util.UUID;

import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = ScalingPolicyController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtAuthenticationEntryPoint.class,
        JwtAccessDeniedHandler.class
})
class ScalingPolicyAuthorizationTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ScalingPolicyService scalingPolicyService;

    @MockBean
    private JwtService jwtService;

    private void stubToken(String token, String role) {
        when(jwtService.validateToken(token)).thenReturn(true);
        when(jwtService.extractUserId(token)).thenReturn(UUID.randomUUID());
        when(jwtService.extractOrganizationId(token)).thenReturn(UUID.randomUUID());
        when(jwtService.extractEmail(token)).thenReturn("user@smartlb.io");
        when(jwtService.extractRoles(token)).thenReturn(List.of(role));
    }

    @Test
    @DisplayName("PATCH /api/v1/autoscaling/policies/{id}/enable allows OPERATOR and ORG_ADMIN, denies VIEWER")
    void enablePolicyRoleChecks() throws Exception {
        UUID policyId = UUID.randomUUID();
        stubToken("operator-token", "OPERATOR");
        stubToken("org-admin-token", "ORG_ADMIN");
        stubToken("viewer-token", "VIEWER");
        doNothing().when(scalingPolicyService).enablePolicy(policyId);

        mockMvc.perform(patch("/api/v1/autoscaling/policies/" + policyId + "/enable")
                        .header("Authorization", "Bearer operator-token"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/autoscaling/policies/" + policyId + "/enable")
                        .header("Authorization", "Bearer org-admin-token"))
                .andExpect(status().isOk());

        mockMvc.perform(patch("/api/v1/autoscaling/policies/" + policyId + "/enable")
                        .header("Authorization", "Bearer viewer-token"))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("DELETE /api/v1/autoscaling/policies/{id} allows ORG_ADMIN and SUPER_ADMIN, denies OPERATOR")
    void deletePolicyRoleChecks() throws Exception {
        UUID policyId = UUID.randomUUID();
        stubToken("org-admin-token", "ORG_ADMIN");
        stubToken("super-admin-token", "SUPER_ADMIN");
        stubToken("operator-token", "OPERATOR");
        doNothing().when(scalingPolicyService).deletePolicy(policyId);

        mockMvc.perform(delete("/api/v1/autoscaling/policies/" + policyId)
                        .header("Authorization", "Bearer org-admin-token"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/autoscaling/policies/" + policyId)
                        .header("Authorization", "Bearer super-admin-token"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/v1/autoscaling/policies/" + policyId)
                        .header("Authorization", "Bearer operator-token"))
                .andExpect(status().isForbidden());
    }
}

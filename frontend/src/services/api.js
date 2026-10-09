import axios from 'axios';

// Configurable gateway base URL
const DEFAULT_GATEWAY_URL = 'http://localhost:8080';

export const getGatewayBaseUrl = () => {
  return localStorage.getItem('smartlb_gateway_url') || DEFAULT_GATEWAY_URL;
};

export const setGatewayBaseUrl = (url) => {
  localStorage.setItem('smartlb_gateway_url', url);
};

export const isDemoModeActive = () => {
  const stored = localStorage.getItem('smartlb_demo_mode');
  return stored === null ? true : stored === 'true';
};

export const setDemoModeActive = (active) => {
  localStorage.setItem('smartlb_demo_mode', active ? 'true' : 'false');
};

export const getAuthToken = () => {
  return localStorage.getItem('smartlb_auth_token') || '';
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('smartlb_auth_token', token);
  } else {
    localStorage.removeItem('smartlb_auth_token');
  }
};

// Create axios client
const apiClient = axios.create({
  timeout: 4000,
});

apiClient.interceptors.request.use((config) => {
  config.baseURL = getGatewayBaseUrl();
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Initial mock data store for standalone running
let mockState = {
  activeTenant: {
    id: 'f47ac10b-58cc-4372-a567-0e02b2c3d479',
    name: 'Acme Cloud Enterprises',
    tier: 'ENTERPRISE',
    role: 'ORG_ADMIN',
    email: 'admin@acmecloud.io'
  },
  websites: [
    {
      id: 'w1-ecommerce-api',
      name: 'E-Commerce Core API',
      domain: 'api.acme-shop.io',
      protocol: 'HTTPS',
      targetPort: 443,
      algorithm: 'AI_ADAPTIVE',
      healthCheckPath: '/health',
      sslEnabled: true,
      status: 'HEALTHY',
      totalRequests24h: 3482910,
      avgLatencyMs: 2.1,
      errorRate: 0.02,
      createdAt: '2026-09-01T10:00:00Z',
      serverIds: ['srv-1', 'srv-2', 'srv-3', 'srv-4', 'srv-5']
    },
    {
      id: 'w2-streaming-gateway',
      name: 'Media Streaming Ingress',
      domain: 'stream.acmeprime.net',
      protocol: 'HTTPS',
      targetPort: 8443,
      algorithm: 'LEAST_CONNECTIONS',
      healthCheckPath: '/actuator/health',
      sslEnabled: true,
      status: 'HEALTHY',
      totalRequests24h: 7891240,
      avgLatencyMs: 3.4,
      errorRate: 0.05,
      createdAt: '2026-09-12T14:20:00Z',
      serverIds: ['srv-1', 'srv-2', 'srv-3']
    },
    {
      id: 'w3-internal-portal',
      name: 'Internal Developer Portal',
      domain: 'dev.internal-acme.org',
      protocol: 'HTTP',
      targetPort: 80,
      algorithm: 'WEIGHTED_ROUND_ROBIN',
      healthCheckPath: '/ping',
      sslEnabled: false,
      status: 'DEGRADED',
      totalRequests24h: 421090,
      avgLatencyMs: 6.8,
      errorRate: 0.42,
      createdAt: '2026-09-20T08:15:00Z',
      serverIds: ['srv-4', 'srv-5']
    }
  ],
  servers: [
    {
      id: 'srv-1',
      name: 'backend-instance-01',
      host: 'localhost',
      port: 5001,
      status: 'UP',
      weight: 10,
      activeConnections: 142,
      cpuUsage: 28.5,
      memoryUsage: 45.2,
      latencyMs: 1.8,
      errorRate: 0.01,
      maxConnections: 1000,
      lastHeartbeat: new Date().toISOString()
    },
    {
      id: 'srv-2',
      name: 'backend-instance-02',
      host: 'localhost',
      port: 5002,
      status: 'UP',
      weight: 10,
      activeConnections: 168,
      cpuUsage: 34.2,
      memoryUsage: 51.0,
      latencyMs: 2.2,
      errorRate: 0.02,
      maxConnections: 1000,
      lastHeartbeat: new Date().toISOString()
    },
    {
      id: 'srv-3',
      name: 'backend-instance-03',
      host: 'localhost',
      port: 5003,
      status: 'UP',
      weight: 15,
      activeConnections: 195,
      cpuUsage: 48.0,
      memoryUsage: 62.4,
      latencyMs: 2.7,
      errorRate: 0.03,
      maxConnections: 1500,
      lastHeartbeat: new Date().toISOString()
    },
    {
      id: 'srv-4',
      name: 'backend-instance-04',
      host: 'localhost',
      port: 5004,
      status: 'UP',
      weight: 10,
      activeConnections: 112,
      cpuUsage: 22.1,
      memoryUsage: 38.6,
      latencyMs: 1.5,
      errorRate: 0.00,
      maxConnections: 1000,
      lastHeartbeat: new Date().toISOString()
    },
    {
      id: 'srv-5',
      name: 'backend-instance-05',
      host: 'localhost',
      port: 5005,
      status: 'DEGRADED',
      weight: 5,
      activeConnections: 280,
      cpuUsage: 82.4,
      memoryUsage: 88.5,
      latencyMs: 12.4,
      errorRate: 1.15,
      maxConnections: 800,
      lastHeartbeat: new Date().toISOString()
    }
  ],
  lbConfigs: {
    'w1-ecommerce-api': {
      algorithm: 'AI_ADAPTIVE',
      healthCheckIntervalSeconds: 5,
      healthCheckTimeoutMs: 1000,
      healthyThreshold: 2,
      unhealthyThreshold: 3,
      circuitBreakerEnabled: true,
      errorThresholdPercentage: 5.0,
      stickySessions: false,
      cookieName: 'SMARTLB_SESSION'
    },
    'w2-streaming-gateway': {
      algorithm: 'LEAST_CONNECTIONS',
      healthCheckIntervalSeconds: 10,
      healthCheckTimeoutMs: 1500,
      healthyThreshold: 2,
      unhealthyThreshold: 3,
      circuitBreakerEnabled: true,
      errorThresholdPercentage: 10.0,
      stickySessions: true,
      cookieName: 'SMARTLB_STREAM_ID'
    },
    'w3-internal-portal': {
      algorithm: 'WEIGHTED_ROUND_ROBIN',
      healthCheckIntervalSeconds: 15,
      healthCheckTimeoutMs: 2000,
      healthyThreshold: 3,
      unhealthyThreshold: 2,
      circuitBreakerEnabled: false,
      errorThresholdPercentage: 15.0,
      stickySessions: false,
      cookieName: 'SMARTLB_INT_PORTAL'
    }
  },
  recentLogs: [
    {
      id: 'log-101',
      timestamp: new Date(Date.now() - 1000 * 2).toISOString(),
      clientIp: '192.168.1.104',
      method: 'GET',
      path: '/api/v1/products?limit=20',
      statusCode: 200,
      targetServer: 'backend-instance-04 (5004)',
      latencyMs: 1.4,
      algorithm: 'AI_ADAPTIVE',
      decisionReason: 'Optimal AI load score (18.2)'
    },
    {
      id: 'log-102',
      timestamp: new Date(Date.now() - 1000 * 4).toISOString(),
      clientIp: '172.56.21.88',
      method: 'POST',
      path: '/api/v1/cart/checkout',
      statusCode: 200,
      targetServer: 'backend-instance-01 (5001)',
      latencyMs: 2.1,
      algorithm: 'AI_ADAPTIVE',
      decisionReason: 'Low active connections (142)'
    },
    {
      id: 'log-103',
      timestamp: new Date(Date.now() - 1000 * 8).toISOString(),
      clientIp: '45.12.98.201',
      method: 'GET',
      path: '/stream/hls/live_1080p.m3u8',
      statusCode: 200,
      targetServer: 'backend-instance-02 (5002)',
      latencyMs: 3.2,
      algorithm: 'LEAST_CONNECTIONS',
      decisionReason: 'Least connection count match'
    },
    {
      id: 'log-104',
      timestamp: new Date(Date.now() - 1000 * 12).toISOString(),
      clientIp: '185.220.101.5',
      method: 'GET',
      path: '/dev/docs/openapi.yaml',
      statusCode: 503,
      targetServer: 'backend-instance-05 (5005)',
      latencyMs: 18.6,
      algorithm: 'WEIGHTED_ROUND_ROBIN',
      decisionReason: 'Instance degraded/shedding load'
    }
  ]
};

// Unified API Service
export const SmartLBApi = {
  // Microservices diagnostic probe
  async checkServicesHealth() {
    const services = [
      { name: 'API Gateway', port: 8080, key: 'gateway', expectedUrl: `${getGatewayBaseUrl()}/actuator/health` },
      { name: 'Auth Service', port: 8081, key: 'auth', expectedUrl: 'http://localhost:8081/actuator/health' },
      { name: 'Customer Service', port: 8082, key: 'customer', expectedUrl: 'http://localhost:8082/actuator/health' },
      { name: 'Admin Service', port: 8083, key: 'admin', expectedUrl: 'http://localhost:8083/actuator/health' },
      { name: 'Load Balancer', port: 8084, key: 'lb', expectedUrl: 'http://localhost:8084/actuator/health' },
      { name: 'Monitoring Service', port: 8085, key: 'monitoring', expectedUrl: 'http://localhost:8085/actuator/health' },
      { name: 'Autoscaling Service', port: 8086, key: 'autoscaling', expectedUrl: 'http://localhost:8086/actuator/health' },
      { name: 'AI Inference Service', port: 8000, key: 'ai', expectedUrl: 'http://localhost:8000/' },
      { name: 'Backend Node 1', port: 5001, key: 'backend1', expectedUrl: 'http://localhost:5001/actuator/health' },
      { name: 'Backend Node 2', port: 5002, key: 'backend2', expectedUrl: 'http://localhost:5002/actuator/health' },
      { name: 'Backend Node 3', port: 5003, key: 'backend3', expectedUrl: 'http://localhost:5003/actuator/health' },
      { name: 'Backend Node 4', port: 5004, key: 'backend4', expectedUrl: 'http://localhost:5004/actuator/health' },
      { name: 'Backend Node 5', port: 5005, key: 'backend5', expectedUrl: 'http://localhost:5005/actuator/health' }
    ];

    if (isDemoModeActive()) {
      return services.map(s => ({
        ...s,
        status: s.key === 'backend5' ? 'DEGRADED' : 'UP',
        latencyMs: Math.floor(Math.random() * 8) + 1,
        mode: 'SIMULATED'
      }));
    }

    const checks = await Promise.allSettled(
      services.map(async (s) => {
        const start = performance.now();
        try {
          const res = await axios.get(s.expectedUrl, { timeout: 1200 });
          return {
            ...s,
            status: res.status >= 200 && res.status < 300 ? 'UP' : 'DEGRADED',
            latencyMs: Math.round(performance.now() - start),
            mode: 'LIVE'
          };
        } catch {
          return {
            ...s,
            status: 'DOWN',
            latencyMs: 0,
            mode: 'LIVE'
          };
        }
      })
    );

    return checks.map((c, i) => c.status === 'fulfilled' ? c.value : { ...services[i], status: 'DOWN', latencyMs: 0, mode: 'LIVE' });
  },

  // Auth Endpoints
  async login(email, password) {
    if (isDemoModeActive()) {
      const mockToken = 'mock_jwt_token_' + Date.now();
      setAuthToken(mockToken);
      return {
        accessToken: mockToken,
        tokenType: 'Bearer',
        user: {
          id: mockState.activeTenant.id,
          email: email || mockState.activeTenant.email,
          role: 'ORG_ADMIN',
          organizationName: mockState.activeTenant.name
        }
      };
    }
    const res = await apiClient.post('/api/v1/auth/login', { email, password });
    if (res.data?.accessToken) {
      setAuthToken(res.data.accessToken);
    }
    return res.data;
  },

  async register(orgName, adminEmail, password) {
    if (isDemoModeActive()) {
      mockState.activeTenant.name = orgName;
      mockState.activeTenant.email = adminEmail;
      return { success: true, message: 'Tenant successfully registered in demo mode' };
    }
    const res = await apiClient.post('/api/v1/auth/register', {
      organizationName: orgName,
      adminEmail,
      adminPassword: password
    });
    return res.data;
  },

  // Websites
  async getWebsites() {
    if (isDemoModeActive()) {
      return [...mockState.websites];
    }
    try {
      const res = await apiClient.get('/api/v1/customer/websites');
      return res.data?.data || res.data || [];
    } catch (err) {
      console.warn('Backend unavailable, returning demo websites', err);
      return [...mockState.websites];
    }
  },

  async createWebsite(websiteData) {
    if (isDemoModeActive()) {
      const newSite = {
        id: 'w-' + Date.now(),
        name: websiteData.name,
        domain: websiteData.domain,
        protocol: websiteData.protocol || 'HTTPS',
        targetPort: parseInt(websiteData.targetPort) || 443,
        algorithm: websiteData.algorithm || 'AI_ADAPTIVE',
        healthCheckPath: websiteData.healthCheckPath || '/health',
        sslEnabled: websiteData.sslEnabled ?? true,
        status: 'HEALTHY',
        totalRequests24h: 0,
        avgLatencyMs: 1.5,
        errorRate: 0.0,
        createdAt: new Date().toISOString(),
        serverIds: ['srv-1', 'srv-2', 'srv-3', 'srv-4']
      };
      mockState.websites.unshift(newSite);
      mockState.lbConfigs[newSite.id] = {
        algorithm: newSite.algorithm,
        healthCheckIntervalSeconds: 5,
        healthCheckTimeoutMs: 1000,
        healthyThreshold: 2,
        unhealthyThreshold: 3,
        circuitBreakerEnabled: true,
        errorThresholdPercentage: 5.0,
        stickySessions: false,
        cookieName: 'SMARTLB_COOKIE'
      };
      return newSite;
    }
    const res = await apiClient.post('/api/v1/customer/websites', websiteData);
    return res.data?.data || res.data;
  },

  async deleteWebsite(websiteId) {
    if (isDemoModeActive()) {
      mockState.websites = mockState.websites.filter(w => w.id !== websiteId);
      delete mockState.lbConfigs[websiteId];
      return true;
    }
    await apiClient.delete(`/api/v1/customer/websites/${websiteId}`);
    return true;
  },

  // Load Balancer Config
  async getLbConfig(websiteId) {
    if (isDemoModeActive()) {
      return mockState.lbConfigs[websiteId] || {
        algorithm: 'AI_ADAPTIVE',
        healthCheckIntervalSeconds: 5,
        healthCheckTimeoutMs: 1000,
        healthyThreshold: 2,
        unhealthyThreshold: 3,
        circuitBreakerEnabled: true,
        errorThresholdPercentage: 5.0,
        stickySessions: false,
        cookieName: 'SMARTLB_COOKIE'
      };
    }
    try {
      const res = await apiClient.get(`/api/v1/customer/websites/${websiteId}/lb-config`);
      return res.data?.data || res.data;
    } catch {
      return mockState.lbConfigs[websiteId];
    }
  },

  async updateLbConfig(websiteId, configData) {
    if (isDemoModeActive()) {
      mockState.lbConfigs[websiteId] = {
        ...mockState.lbConfigs[websiteId],
        ...configData
      };
      const site = mockState.websites.find(w => w.id === websiteId);
      if (site && configData.algorithm) {
        site.algorithm = configData.algorithm;
      }
      return mockState.lbConfigs[websiteId];
    }
    const res = await apiClient.put(`/api/v1/customer/websites/${websiteId}/lb-config`, configData);
    return res.data?.data || res.data;
  },

  // Backend Servers / Instances
  async getServers() {
    if (isDemoModeActive()) {
      // Return fresh cloned servers with slight live fluctuation
      return mockState.servers.map(s => {
        if (s.status === 'DOWN') return { ...s, activeConnections: 0, cpuUsage: 0, latencyMs: 0 };
        const cpuFluct = Math.min(99, Math.max(5, s.cpuUsage + (Math.random() * 4 - 2)));
        const connFluct = Math.max(10, Math.round(s.activeConnections + (Math.random() * 10 - 5)));
        return {
          ...s,
          cpuUsage: parseFloat(cpuFluct.toFixed(1)),
          activeConnections: connFluct,
          lastHeartbeat: new Date().toISOString()
        };
      });
    }
    try {
      const res = await apiClient.get('/api/instances');
      return res.data?.data || res.data || mockState.servers;
    } catch {
      return mockState.servers;
    }
  },

  async registerServer(serverData) {
    if (isDemoModeActive()) {
      const newServer = {
        id: 'srv-' + (mockState.servers.length + 1),
        name: serverData.name || `backend-instance-0${mockState.servers.length + 1}`,
        host: serverData.host || 'localhost',
        port: parseInt(serverData.port) || (5000 + mockState.servers.length + 1),
        status: 'UP',
        weight: parseInt(serverData.weight) || 10,
        activeConnections: 0,
        cpuUsage: 12.0,
        memoryUsage: 25.0,
        latencyMs: 1.2,
        errorRate: 0.0,
        maxConnections: parseInt(serverData.maxConnections) || 1000,
        lastHeartbeat: new Date().toISOString()
      };
      mockState.servers.push(newServer);
      return newServer;
    }
    const res = await apiClient.post('/api/instances', serverData);
    return res.data?.data || res.data;
  },

  async updateServerStatus(serverId, newStatus) {
    if (isDemoModeActive()) {
      const srv = mockState.servers.find(s => s.id === serverId);
      if (srv) {
        srv.status = newStatus;
        if (newStatus === 'DOWN') {
          srv.activeConnections = 0;
          srv.cpuUsage = 0;
        } else if (newStatus === 'DEGRADED') {
          srv.cpuUsage = 85.0;
          srv.latencyMs = 15.0;
        } else if (newStatus === 'UP') {
          srv.cpuUsage = 30.0;
          srv.latencyMs = 2.0;
        }
      }
      return srv;
    }
    const res = await apiClient.put(`/api/instances/${serverId}/status`, { status: newStatus });
    return res.data;
  },

  async updateServerWeight(serverId, newWeight) {
    if (isDemoModeActive()) {
      const srv = mockState.servers.find(s => s.id === serverId);
      if (srv) {
        srv.weight = parseInt(newWeight);
      }
      return srv;
    }
    const res = await apiClient.put(`/api/instances/${serverId}/weight`, { weight: newWeight });
    return res.data;
  },

  // AI Decision Inference
  async getAiRoutingDecision(clientIp = '192.168.1.15', requestPath = '/api/v1/orders', serversOverride = null) {
    const serversToScore = serversOverride || mockState.servers.filter(s => s.status !== 'DOWN');
    
    if (isDemoModeActive()) {
      // Calculate real AI heuristic score: score = connections * 0.4 + cpu * 0.6 + error * 10
      let bestServer = null;
      let minScore = Infinity;
      const scoredServers = serversToScore.map(s => {
        const score = (s.activeConnections * 0.4) + (s.cpuUsage * 0.6) + (s.errorRate * 10.0);
        if (score < minScore) {
          minScore = score;
          bestServer = s;
        }
        return {
          id: s.id,
          name: s.name,
          port: s.port,
          score: parseFloat(score.toFixed(2)),
          activeConnections: s.activeConnections,
          cpuUsage: s.cpuUsage,
          errorRate: s.errorRate
        };
      });

      return {
        recommended_server_id: bestServer ? bestServer.id : 'srv-1',
        recommended_server_name: bestServer ? bestServer.name : 'backend-instance-01',
        recommended_server_port: bestServer ? bestServer.port : 5001,
        best_score: parseFloat(minScore.toFixed(2)),
        prediction_confidence: 0.98,
        algorithm: 'Predictive Load Balancer Anomaly Scorer (FastAPI Scikit)',
        inference_latency_ms: 1.4,
        client_ip: clientIp,
        request_path: requestPath,
        scored_candidates: scoredServers
      };
    }

    try {
      const payload = {
        client_ip: clientIp,
        request_path: requestPath,
        servers: serversToScore.map(s => ({
          server_id: s.id,
          active_connections: s.activeConnections,
          cpu_usage: s.cpuUsage,
          error_rate: s.errorRate,
          latency_ms: s.latencyMs
        }))
      };
      // Try gateway route or direct FastAPI port 8000
      let res;
      try {
        res = await apiClient.post('/api/v1/ai/routing/decision', payload);
      } catch {
        res = await axios.post('http://localhost:8000/routing/decision', payload, { timeout: 1500 });
      }
      return res.data;
    } catch {
      // Fallback to internal scoring logic
      return this.getAiRoutingDecision(clientIp, requestPath, serversOverride);
    }
  },

  // Monitoring Metrics & Real-time Logs
  async getMonitoringSummary() {
    const activeServers = mockState.servers.filter(s => s.status === 'UP').length;
    const totalServers = mockState.servers.length;
    return {
      activeTenantsCount: 14,
      totalWebsitesCount: mockState.websites.length,
      activeServersCount: activeServers,
      totalServersCount: totalServers,
      totalRequestsToday: 11794240,
      currentThroughputRps: 2450 + Math.floor(Math.random() * 300 - 150),
      avgLatencyMs: 2.14,
      p95LatencyMs: 4.8,
      p99LatencyMs: 9.2,
      overallErrorRate: 0.03,
      aiOptimizationScore: 99.4,
      healthCheckUptime24h: 99.98
    };
  },

  async getRecentLogs(limit = 20) {
    return mockState.recentLogs.slice(0, limit);
  },

  // Traffic Dispatch / Simulation
  async sendTrafficRequest({ clientIp, path, tenantId, customHeaders = {} }) {
    const timestamp = new Date().toISOString();
    const upServers = mockState.servers.filter(s => s.status !== 'DOWN');
    
    // Pick server using AI / least connection logic
    const aiDecision = await this.getAiRoutingDecision(clientIp, path, upServers);
    const selectedServer = upServers.find(s => s.id === aiDecision.recommended_server_id) || upServers[0];

    const statusCode = (selectedServer && selectedServer.status === 'DEGRADED') ? (Math.random() > 0.5 ? 503 : 200) : 200;
    const latency = selectedServer ? parseFloat((selectedServer.latencyMs + Math.random() * 1.2).toFixed(2)) : 5.0;

    const newLog = {
      id: 'log-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
      timestamp,
      clientIp: clientIp || '10.0.4.12',
      method: 'GET',
      path: path || '/api/v1/catalog',
      statusCode,
      targetServer: `${selectedServer?.name || 'backend-01'} (${selectedServer?.port || 5001})`,
      latencyMs: latency,
      algorithm: 'AI_ADAPTIVE',
      decisionReason: `AI score: ${aiDecision.best_score} on port ${selectedServer?.port}`
    };

    mockState.recentLogs.unshift(newLog);
    if (mockState.recentLogs.length > 100) {
      mockState.recentLogs.pop();
    }

    if (!isDemoModeActive()) {
      // Try sending real HTTP request through gateway proxy
      try {
        const res = await apiClient.get('/proxy' + path, {
          headers: {
            'X-Tenant-ID': tenantId || mockState.activeTenant.id,
            'X-Client-IP': clientIp,
            ...customHeaders
          },
          timeout: 2500
        });
        return {
          status: res.status,
          handledBy: res.headers['x-served-by'] || selectedServer?.name,
          latencyMs: latency,
          log: newLog
        };
      } catch (err) {
        // Fallback response for simulator
        return {
          status: statusCode,
          handledBy: selectedServer?.name,
          latencyMs: latency,
          log: newLog,
          liveGatewayError: err.message
        };
      }
    }

    return {
      status: statusCode,
      handledBy: selectedServer?.name,
      port: selectedServer?.port,
      latencyMs: latency,
      log: newLog
    };
  }
};

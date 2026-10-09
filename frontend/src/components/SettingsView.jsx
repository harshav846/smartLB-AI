import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Server, 
  Activity, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Save, 
  Database,
  ShieldCheck,
  Globe
} from 'lucide-react';
import { 
  SmartLBApi, 
  getGatewayBaseUrl, 
  setGatewayBaseUrl, 
  isDemoModeActive, 
  setDemoModeActive 
} from '../services/api';

export default function SettingsView() {
  const [gatewayUrl, setGatewayUrl] = useState(getGatewayBaseUrl());
  const [demoMode, setDemoMode] = useState(isDemoModeActive());
  const [services, setServices] = useState([]);
  const [probing, setProbing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const probeServices = async () => {
    setProbing(true);
    try {
      const data = await SmartLBApi.checkServicesHealth();
      setServices(data);
    } finally {
      setProbing(false);
    }
  };

  useEffect(() => {
    probeServices();
  }, []);

  const handleSaveSettings = (e) => {
    e.preventDefault();
    setGatewayBaseUrl(gatewayUrl);
    setDemoModeActive(demoMode);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      window.location.reload();
    }, 1200);
  };

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">System Diagnostics & Mesh Registry</h1>
            <span className="badge-custom badge-cyan font-mono">13 Microservices</span>
          </div>
          <p className="text-muted small mb-0">
            Probe ports, manage API gateway URL endpoints, and toggle between Live and Standalone Simulator modes.
          </p>
        </div>

        <button 
          onClick={probeServices} 
          disabled={probing}
          className="btn btn-action-secondary small"
        >
          <RefreshCw size={14} className={probing ? 'spinner-border spinner-border-sm' : ''} />
          <span>{probing ? 'Probing Mesh...' : 'Probe All Services'}</span>
        </button>
      </div>

      {/* Gateway & Environment Configuration */}
      <div className="glass-panel p-4 mb-4">
        <h3 className="h6 fw-bold text-white mb-3 d-flex align-items-center gap-2">
          <Settings size={18} className="text-cyan" /> Core Connectivity Settings
        </h3>

        <form onSubmit={handleSaveSettings}>
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-8">
              <label className="form-label small text-muted">API Gateway Ingress URL</label>
              <input 
                type="text" 
                className="form-control custom-input font-mono" 
                value={gatewayUrl}
                onChange={(e) => setGatewayUrl(e.target.value)}
                placeholder="http://localhost:8080"
              />
              <span className="text-muted small font-mono" style={{ fontSize: '0.74rem' }}>
                Spring Cloud Gateway port routing to auth, customer, monitoring, and proxy modules.
              </span>
            </div>

            <div className="col-12 col-md-4">
              <label className="form-label small text-muted">Execution Mode</label>
              <div 
                onClick={() => setDemoMode(!demoMode)}
                className="p-2 rounded-2 cursor-pointer d-flex align-items-center justify-content-between"
                style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)', height: '42px', cursor: 'pointer' }}
              >
                <span className="small text-white font-mono">{demoMode ? 'Standalone Simulator' : 'Live Gateway Mesh'}</span>
                <span className={`status-dot ${demoMode ? 'degraded' : 'online'}`}></span>
              </div>
            </div>
          </div>

          <div className="d-flex justify-content-between align-items-center pt-2">
            <div>
              {saveSuccess && (
                <span className="text-emerald small font-mono fw-bold">
                  ✓ Configuration saved. Reloading console...
                </span>
              )}
            </div>
            <button type="submit" className="btn btn-action-primary">
              <Save size={16} /> Save & Apply Config
            </button>
          </div>
        </form>
      </div>

      {/* Microservice Port Registry & Health Matrix */}
      <div className="glass-panel p-4">
        <h3 className="h6 fw-bold text-white mb-1 d-flex align-items-center gap-2">
          <Server size={18} className="text-cyan" /> Microservices & Backend Port Directory
        </h3>
        <p className="text-secondary small mb-3">
          Architecture overview of the SmartLB-AI container ecosystem defined in <code>docker-compose.yml</code>.
        </p>

        <div className="table-responsive">
          <table className="custom-table font-mono" style={{ fontSize: '0.84rem' }}>
            <thead>
              <tr>
                <th>Service Name</th>
                <th>Port</th>
                <th>Technology</th>
                <th>Status</th>
                <th>Probe Latency</th>
                <th>Health URL</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => {
                const isUp = s.status === 'UP';
                const isDegraded = s.status === 'DEGRADED';
                return (
                  <tr key={s.key}>
                    <td className="text-white fw-bold">
                      {s.name}
                    </td>
                    <td>
                      <span className="badge-custom badge-cyan">
                        Port {s.port}
                      </span>
                    </td>
                    <td className="text-muted">
                      {s.port === 8000 ? 'FastAPI Python' : s.port === 8080 ? 'Spring Cloud Gateway' : 'Spring Boot 3.x'}
                    </td>
                    <td>
                      <span className={`badge-custom ${isUp ? 'badge-emerald' : isDegraded ? 'badge-amber' : 'badge-rose'}`}>
                        {s.status}
                      </span>
                    </td>
                    <td>
                      <span className={isUp ? 'text-emerald' : 'text-muted'}>
                        {s.latencyMs > 0 ? `${s.latencyMs} ms` : '-'}
                      </span>
                    </td>
                    <td className="text-muted small" style={{ fontSize: '0.74rem' }}>
                      {s.expectedUrl}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

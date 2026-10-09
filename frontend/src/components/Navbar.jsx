import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Zap, 
  Server, 
  Settings, 
  User, 
  Play, 
  RefreshCw,
  Layers,
  CheckCircle2,
  AlertTriangle,
  XCircle
} from 'lucide-react';
import { isDemoModeActive, setDemoModeActive, SmartLBApi } from '../services/api';

export default function Navbar({ onOpenServicesModal, onOpenAuthModal, activeTab, setActiveTab }) {
  const [demoMode, setDemoMode] = useState(isDemoModeActive());
  const [servicesSummary, setServicesSummary] = useState({ up: 12, total: 13 });
  const [isSimulatingTraffic, setIsSimulatingTraffic] = useState(false);

  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const statuses = await SmartLBApi.checkServicesHealth();
        const upCount = statuses.filter(s => s.status === 'UP').length;
        setServicesSummary({ up: upCount, total: statuses.length });
      } catch {
        setServicesSummary({ up: 12, total: 13 });
      }
    };
    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, [demoMode]);

  const handleToggleDemoMode = () => {
    const nextMode = !demoMode;
    setDemoMode(nextMode);
    setDemoModeActive(nextMode);
    window.location.reload();
  };

  const handleQuickBurst = async () => {
    setIsSimulatingTraffic(true);
    for (let i = 0; i < 5; i++) {
      await SmartLBApi.sendTrafficRequest({
        clientIp: `192.168.1.${Math.floor(Math.random() * 200) + 10}`,
        path: `/api/v1/products/item-${Math.floor(Math.random() * 50)}`,
        tenantId: 'acme-prod'
      });
    }
    setTimeout(() => setIsSimulatingTraffic(false), 600);
  };

  return (
    <header className="navbar navbar-dark bg-secondary px-4 py-2 border-bottom border-secondary d-flex justify-content-between align-items-center" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)' }}>
      {/* Brand */}
      <div className="d-flex align-items-center gap-3">
        <div className="d-flex align-items-center gap-2 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
          <div className="p-2 rounded-3" style={{ background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.2), rgba(0, 112, 243, 0.2))', border: '1px solid rgba(0, 240, 255, 0.4)' }}>
            <Zap size={22} className="text-cyan" />
          </div>
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold fs-5 tracking-tight text-white">SmartLB<span className="text-cyan">-AI</span></span>
              <span className="badge-custom badge-cyan font-mono">v1.0 Pro</span>
            </div>
            <div className="text-muted small" style={{ fontSize: '0.72rem' }}>
              Multi-Tenant Cloud Load Balancer Control Console
            </div>
          </div>
        </div>
      </div>

      {/* Center status indicators */}
      <div className="d-none d-lg-flex align-items-center gap-4">
        {/* Services Status Pill */}
        <button 
          onClick={onOpenServicesModal}
          className="btn btn-action-secondary py-1 px-3 d-flex align-items-center gap-2"
          title="Click to view all 13 microservices and backend statuses"
        >
          <span className={`status-dot ${servicesSummary.up === servicesSummary.total ? 'online' : 'degraded'}`}></span>
          <span className="small text-muted">Mesh Fleet:</span>
          <span className="font-mono small fw-bold text-white">{servicesSummary.up}/{servicesSummary.total} Nodes Active</span>
        </button>

        {/* AI Scoring Indicator */}
        <div className="d-flex align-items-center gap-2 px-3 py-1 rounded-pill" style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.3)' }}>
          <Cpu size={14} className="text-violet" />
          <span className="small text-muted">AI Heuristic:</span>
          <span className="font-mono small fw-bold text-violet">Online (1.4ms inference)</span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="d-flex align-items-center gap-3">
        {/* Quick Traffic Burst */}
        <button 
          onClick={handleQuickBurst}
          disabled={isSimulatingTraffic}
          className="btn btn-action-primary py-1 px-3 small"
          title="Dispatch 5 instant load test requests to the load balancer"
        >
          <Play size={14} className={isSimulatingTraffic ? 'spinner-border spinner-border-sm' : ''} />
          <span>{isSimulatingTraffic ? 'Firing...' : 'Fire Traffic'}</span>
        </button>

        {/* Mode Toggle Switch */}
        <div 
          onClick={handleToggleDemoMode}
          className="px-2 py-1 rounded-3 d-flex align-items-center gap-2 cursor-pointer"
          style={{ 
            background: demoMode ? 'rgba(245, 158, 11, 0.12)' : 'rgba(16, 185, 129, 0.12)', 
            border: `1px solid ${demoMode ? 'rgba(245, 158, 11, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
            cursor: 'pointer' 
          }}
          title="Toggle between Demo Simulation Mode and Live Backend Gateway mode"
        >
          <span className={`status-dot ${demoMode ? 'degraded' : 'online'}`}></span>
          <span className={`small fw-bold font-mono ${demoMode ? 'text-amber' : 'text-emerald'}`}>
            {demoMode ? 'SIMULATOR MODE' : 'LIVE GATEWAY (8080)'}
          </span>
        </div>

        {/* User Account / Auth Modal Trigger */}
        <button 
          onClick={onOpenAuthModal}
          className="btn btn-action-secondary py-1 px-2 d-flex align-items-center gap-2"
          title="Tenant Profile & Authentication"
        >
          <User size={16} />
          <span className="small d-none d-sm-inline">Acme Corp</span>
        </button>
      </div>
    </header>
  );
}

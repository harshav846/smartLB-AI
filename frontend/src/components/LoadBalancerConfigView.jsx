import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Cpu, 
  RefreshCw, 
  Activity, 
  ShieldAlert, 
  Layers, 
  Check, 
  Save, 
  Sparkles,
  HelpCircle,
  ToggleLeft,
  ToggleRight
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function LoadBalancerConfigView() {
  const [websites, setWebsites] = useState([]);
  const [selectedSiteId, setSelectedSiteId] = useState('');
  const [config, setConfig] = useState({
    algorithm: 'AI_ADAPTIVE',
    healthCheckIntervalSeconds: 5,
    healthCheckTimeoutMs: 1000,
    healthyThreshold: 2,
    unhealthyThreshold: 3,
    circuitBreakerEnabled: true,
    errorThresholdPercentage: 5.0,
    stickySessions: false,
    cookieName: 'SMARTLB_SESSION'
  });
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const init = async () => {
      const sites = await SmartLBApi.getWebsites();
      setWebsites(sites);
      if (sites.length > 0) {
        setSelectedSiteId(sites[0].id);
        const cfg = await SmartLBApi.getLbConfig(sites[0].id);
        if (cfg) setConfig(cfg);
      }
    };
    init();
  }, []);

  const handleSiteChange = async (siteId) => {
    setSelectedSiteId(siteId);
    setLoading(true);
    try {
      const cfg = await SmartLBApi.getLbConfig(siteId);
      if (cfg) setConfig(cfg);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    await SmartLBApi.updateLbConfig(selectedSiteId, config);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const algorithms = [
    {
      id: 'AI_ADAPTIVE',
      name: 'AI Predictive Adaptive',
      badge: 'Recommended',
      badgeClass: 'badge-cyan',
      icon: Cpu,
      description: 'Leverages the FastAPI Scikit-learn scoring engine. Heuristic evaluates CPU load, connection load, and error rate in 1.4ms to select optimal node.',
      formula: 'Score = (Conn × 0.4) + (CPU × 0.6) + (Err × 10.0)'
    },
    {
      id: 'LEAST_CONNECTIONS',
      name: 'Least Connections',
      badge: 'Low Latency',
      badgeClass: 'badge-emerald',
      icon: Activity,
      description: 'Routes new requests directly to the node currently managing the fewest concurrent active client requests.',
      formula: 'Target = min(active_connections)'
    },
    {
      id: 'WEIGHTED_ROUND_ROBIN',
      name: 'Weighted Round Robin',
      badge: 'Capacity Balanced',
      badgeClass: 'badge-purple',
      icon: Layers,
      description: 'Cycles sequentially across the fleet, factoring in individual server weight multipliers to balance uneven hardware.',
      formula: 'Ratio = Server_Weight / Total_Fleet_Weight'
    },
    {
      id: 'ROUND_ROBIN',
      name: 'Standard Round Robin',
      badge: 'Default',
      badgeClass: 'badge-amber',
      icon: RefreshCw,
      description: 'Evenly distributes requests across each healthy backend server in a deterministic cyclical queue.',
      formula: 'Next = (Index + 1) % Active_Servers'
    },
    {
      id: 'IP_HASH',
      name: 'Client IP Hash Affinity',
      badge: 'Stateful',
      badgeClass: 'badge-purple',
      icon: Sliders,
      description: 'Calculates a deterministic hash of the client IP address to ensure sticky sessions without relying on cookies.',
      formula: 'Hash = md5(client_ip) % Server_Count'
    }
  ];

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">Load Balancing Algorithms & Rules</h1>
            <span className="badge-custom badge-purple font-mono">Dynamic Dispatcher</span>
          </div>
          <p className="text-muted small mb-0">
            Tune dispatching algorithms, health probing thresholds, and failover circuit breakers.
          </p>
        </div>

        {/* Website Selector */}
        <div className="d-flex align-items-center gap-2">
          <span className="text-muted small">Target Site:</span>
          <select 
            value={selectedSiteId} 
            onChange={(e) => handleSiteChange(e.target.value)}
            className="form-select custom-input font-mono small py-1"
            style={{ width: '220px' }}
          >
            {websites.map(w => (
              <option key={w.id} value={w.id}>{w.name} ({w.domain})</option>
            ))}
          </select>
        </div>
      </div>

      <form onSubmit={handleSave}>
        {/* Algorithm Selection Cards */}
        <div className="mb-4">
          <label className="form-label text-white fw-bold small text-uppercase tracking-wider mb-3">
            Select Routing Algorithm
          </label>
          <div className="row g-3">
            {algorithms.map((algo) => {
              const Icon = algo.icon;
              const isSelected = config.algorithm === algo.id;
              return (
                <div key={algo.id} className="col-12 col-md-6 col-xl-4">
                  <div 
                    onClick={() => setConfig({ ...config, algorithm: algo.id })}
                    className={`glass-panel p-4 h-100 cursor-pointer transition ${isSelected ? 'glass-panel-glow' : ''}`}
                    style={{
                      borderColor: isSelected ? 'var(--accent-cyan)' : 'var(--border-color)',
                      backgroundColor: isSelected ? 'rgba(0, 240, 255, 0.05)' : 'var(--bg-card)',
                      cursor: 'pointer'
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div className="d-flex align-items-center gap-2">
                        <Icon size={18} className={isSelected ? 'text-cyan' : 'text-muted'} />
                        <span className="fw-bold text-white small">{algo.name}</span>
                      </div>
                      <span className={`badge-custom ${algo.badgeClass}`}>
                        {algo.badge}
                      </span>
                    </div>

                    <p className="text-secondary small mb-3" style={{ fontSize: '0.82rem', minHeight: '48px' }}>
                      {algo.description}
                    </p>

                    <div className="p-2 rounded-2 font-mono small text-muted" style={{ background: 'rgba(0,0,0,0.3)', fontSize: '0.74rem' }}>
                      <span className="text-cyan">{algo.formula}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Health Check & Circuit Breaker Fine Tuning */}
        <div className="row g-4 mb-4">
          <div className="col-12 col-lg-6">
            <div className="glass-panel p-4 h-100">
              <h3 className="h6 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <Activity size={16} className="text-cyan" /> Health Probing Loop Parameters
              </h3>
              <p className="text-secondary small mb-3">
                Continuous background probes verify target backend responsiveness.
              </p>

              <div className="row g-3">
                <div className="col-6">
                  <label className="form-label small text-muted">Probe Interval (seconds)</label>
                  <input 
                    type="number" 
                    className="form-control custom-input font-mono" 
                    value={config.healthCheckIntervalSeconds}
                    onChange={(e) => setConfig({ ...config, healthCheckIntervalSeconds: parseInt(e.target.value) })}
                    min="1" max="60"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small text-muted">Timeout Threshold (ms)</label>
                  <input 
                    type="number" 
                    className="form-control custom-input font-mono" 
                    value={config.healthCheckTimeoutMs}
                    onChange={(e) => setConfig({ ...config, healthCheckTimeoutMs: parseInt(e.target.value) })}
                    min="100" max="10000" step="100"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small text-muted">Healthy Threshold (passes)</label>
                  <input 
                    type="number" 
                    className="form-control custom-input font-mono" 
                    value={config.healthyThreshold}
                    onChange={(e) => setConfig({ ...config, healthyThreshold: parseInt(e.target.value) })}
                    min="1" max="10"
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small text-muted">Unhealthy Threshold (fails)</label>
                  <input 
                    type="number" 
                    className="form-control custom-input font-mono" 
                    value={config.unhealthyThreshold}
                    onChange={(e) => setConfig({ ...config, unhealthyThreshold: parseInt(e.target.value) })}
                    min="1" max="10"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="col-12 col-lg-6">
            <div className="glass-panel p-4 h-100">
              <h3 className="h6 fw-bold text-white mb-1 d-flex align-items-center gap-2">
                <ShieldAlert size={16} className="text-amber" /> Circuit Breaker & Session Affinity
              </h3>
              <p className="text-secondary small mb-3">
                Automatic eviction when instances exceed failure tolerance limits.
              </p>

              <div className="form-check form-switch mb-3">
                <input 
                  className="form-check-input" 
                  type="checkbox" 
                  id="circuitCheck"
                  checked={config.circuitBreakerEnabled}
                  onChange={(e) => setConfig({ ...config, circuitBreakerEnabled: e.target.checked })}
                />
                <label className="form-check-label text-white small fw-semibold" htmlFor="circuitCheck">
                  Enable Dynamic Circuit Breaker
                </label>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted">Error Tolerance Threshold (%)</label>
                <div className="d-flex align-items-center gap-3">
                  <input 
                    type="range" 
                    className="form-range" 
                    min="1" max="50" step="1"
                    value={config.errorThresholdPercentage}
                    onChange={(e) => setConfig({ ...config, errorThresholdPercentage: parseFloat(e.target.value) })}
                  />
                  <span className="font-mono text-cyan fw-bold small" style={{ minWidth: '45px' }}>
                    {config.errorThresholdPercentage}%
                  </span>
                </div>
              </div>

              <div className="form-check form-switch mb-2">
                <input 
                  className="form-check-input" 
                  type="checkbox" 
                  id="stickyCheck"
                  checked={config.stickySessions}
                  onChange={(e) => setConfig({ ...config, stickySessions: e.target.checked })}
                />
                <label className="form-check-label text-white small fw-semibold" htmlFor="stickyCheck">
                  Sticky Sessions (Cookie Based)
                </label>
              </div>

              {config.stickySessions && (
                <div className="mt-2">
                  <label className="form-label small text-muted">Cookie Identifier</label>
                  <input 
                    type="text" 
                    className="form-control custom-input font-mono small" 
                    value={config.cookieName}
                    onChange={(e) => setConfig({ ...config, cookieName: e.target.value })}
                  />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Submit Actions */}
        <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary" style={{ borderColor: 'var(--border-color)' }}>
          <div className="text-muted small">
            {savedSuccess ? (
              <span className="text-emerald fw-bold d-flex align-items-center gap-1 font-mono">
                <Check size={16} /> Load balancer configuration updated and propagated to proxy!
              </span>
            ) : (
              <span>Changes take effect on all incoming requests immediately.</span>
            )}
          </div>
          <button type="submit" className="btn btn-action-primary">
            <Save size={16} /> Deploy Load Balancer Policy
          </button>
        </div>
      </form>
    </div>
  );
}

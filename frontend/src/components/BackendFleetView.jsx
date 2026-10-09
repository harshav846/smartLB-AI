import React, { useState, useEffect } from 'react';
import { 
  Server, 
  Plus, 
  Power, 
  AlertTriangle, 
  CheckCircle2, 
  Sliders, 
  RotateCcw, 
  TrendingUp, 
  Cpu, 
  Database,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function BackendFleetView() {
  const [servers, setServers] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newServer, setNewServer] = useState({
    name: '',
    host: 'localhost',
    port: 5006,
    weight: 10,
    maxConnections: 1000
  });

  const loadServers = async () => {
    const data = await SmartLBApi.getServers();
    setServers(data);
  };

  useEffect(() => {
    loadServers();
    const interval = setInterval(loadServers, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (serverId, nextStatus) => {
    await SmartLBApi.updateServerStatus(serverId, nextStatus);
    loadServers();
  };

  const handleWeightChange = async (serverId, newWeight) => {
    await SmartLBApi.updateServerWeight(serverId, newWeight);
    loadServers();
  };

  const handleAddServer = async (e) => {
    e.preventDefault();
    await SmartLBApi.registerServer(newServer);
    setIsAddModalOpen(false);
    setNewServer({
      name: '',
      host: 'localhost',
      port: 5006,
      weight: 10,
      maxConnections: 1000
    });
    loadServers();
  };

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">Backend Fleet & Instance Fleet</h1>
            <span className="badge-custom badge-emerald font-mono">
              {servers.filter(s => s.status === 'UP').length} / {servers.length} Healthy
            </span>
          </div>
          <p className="text-muted small mb-0">
            Real-time management for target Spring Boot backend instances on ports 5001 through 5005.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="btn btn-action-primary small"
          >
            <Plus size={16} /> Register Instance
          </button>
        </div>
      </div>

      {/* Fleet Overview Cards */}
      <div className="row g-4 mb-4">
        {servers.map((srv) => {
          const isUp = srv.status === 'UP';
          const isDegraded = srv.status === 'DEGRADED';
          const isDown = srv.status === 'DOWN';

          return (
            <div key={srv.id} className="col-12 col-md-6 col-xl-4">
              <div 
                className={`glass-panel p-4 h-100 d-flex flex-column justify-content-between ${isDegraded ? 'border-warning' : isDown ? 'border-danger' : ''}`}
                style={{
                  borderLeft: `4px solid ${isUp ? 'var(--accent-emerald)' : isDegraded ? 'var(--accent-amber)' : 'var(--accent-rose)'}`
                }}
              >
                <div>
                  {/* Top Bar */}
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <Server size={18} className={isUp ? 'text-emerald' : isDegraded ? 'text-amber' : 'text-rose'} />
                        <h3 className="h6 fw-bold text-white mb-0 font-mono">{srv.name}</h3>
                      </div>
                      <span className="text-muted small font-mono" style={{ fontSize: '0.74rem' }}>
                        {srv.host}:{srv.port}
                      </span>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                      <span className={`status-dot ${isUp ? 'online' : isDegraded ? 'degraded' : 'offline'}`}></span>
                      <span className={`badge-custom ${isUp ? 'badge-emerald' : isDegraded ? 'badge-amber' : 'badge-rose'}`}>
                        {srv.status}
                      </span>
                    </div>
                  </div>

                  {/* Resource Gauges */}
                  <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid var(--border-color)' }}>
                    <div className="mb-2">
                      <div className="d-flex justify-content-between text-muted small font-mono mb-1">
                        <span>CPU Utilization</span>
                        <span className={srv.cpuUsage > 75 ? 'text-rose fw-bold' : 'text-cyan'}>{srv.cpuUsage}%</span>
                      </div>
                      <div className="load-progress-bar">
                        <div 
                          className="load-progress-fill" 
                          style={{ 
                            width: `${srv.cpuUsage}%`, 
                            backgroundColor: srv.cpuUsage > 75 ? 'var(--accent-rose)' : 'var(--accent-cyan)' 
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="mb-2">
                      <div className="d-flex justify-content-between text-muted small font-mono mb-1">
                        <span>Memory Load</span>
                        <span className="text-violet">{srv.memoryUsage}%</span>
                      </div>
                      <div className="load-progress-bar">
                        <div 
                          className="load-progress-fill" 
                          style={{ 
                            width: `${srv.memoryUsage}%`, 
                            backgroundColor: 'var(--accent-violet)' 
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="row g-2 mt-2 pt-2 border-top border-secondary font-mono small" style={{ borderColor: 'var(--border-color)', fontSize: '0.74rem' }}>
                      <div className="col-6 text-muted">
                        Active Sessions: <span className="text-white fw-bold">{srv.activeConnections}</span>
                      </div>
                      <div className="col-6 text-muted">
                        Avg Latency: <span className="text-emerald fw-bold">{srv.latencyMs}ms</span>
                      </div>
                      <div className="col-6 text-muted">
                        Error Rate: <span className={srv.errorRate > 0.1 ? 'text-rose' : 'text-muted'}>{srv.errorRate}%</span>
                      </div>
                      <div className="col-6 text-muted">
                        Max Capacity: <span className="text-white">{srv.maxConnections}</span>
                      </div>
                    </div>
                  </div>

                  {/* Weight Slider */}
                  <div className="mb-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label className="form-label small text-muted mb-0">Dispatcher Weight Ratio</label>
                      <span className="badge-custom badge-purple font-mono" style={{ fontSize: '0.72rem' }}>
                        Weight: {srv.weight}
                      </span>
                    </div>
                    <input 
                      type="range" 
                      className="form-range" 
                      min="1" max="50" step="1"
                      value={srv.weight}
                      onChange={(e) => handleWeightChange(srv.id, e.target.value)}
                    />
                  </div>
                </div>

                {/* Instance State Actions */}
                <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary" style={{ borderColor: 'var(--border-color)' }}>
                  <span className="text-muted small">Controls:</span>
                  <div className="d-flex gap-2">
                    {isUp && (
                      <>
                        <button 
                          onClick={() => handleStatusChange(srv.id, 'DEGRADED')}
                          className="btn btn-action-secondary small py-1 px-2 text-amber"
                          title="Simulate high load/degradation"
                        >
                          Degrade
                        </button>
                        <button 
                          onClick={() => handleStatusChange(srv.id, 'DOWN')}
                          className="btn btn-action-danger small py-1 px-2"
                          title="Drain and take offline"
                        >
                          <Power size={14} /> Drain
                        </button>
                      </>
                    )}
                    {(isDegraded || isDown) && (
                      <button 
                        onClick={() => handleStatusChange(srv.id, 'UP')}
                        className="btn btn-action-primary small py-1 px-3"
                        title="Revive back to UP status"
                      >
                        <CheckCircle2 size={14} /> Revive Online
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Instance Modal */}
      {isAddModalOpen && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-glass p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="modal-title fw-bold text-white">Register Backend Target Node</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setIsAddModalOpen(false)}></button>
              </div>

              <form onSubmit={handleAddServer}>
                <div className="mb-3">
                  <label className="form-label small text-muted">Node Name</label>
                  <input 
                    type="text" 
                    required 
                    className="form-control custom-input" 
                    placeholder="e.g. backend-instance-06"
                    value={newServer.name}
                    onChange={(e) => setNewServer({ ...newServer, name: e.target.value })}
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-7">
                    <label className="form-label small text-muted">Host IP / DNS</label>
                    <input 
                      type="text" 
                      required 
                      className="form-control custom-input font-mono" 
                      value={newServer.host}
                      onChange={(e) => setNewServer({ ...newServer, host: e.target.value })}
                    />
                  </div>
                  <div className="col-5">
                    <label className="form-label small text-muted">Port</label>
                    <input 
                      type="number" 
                      required 
                      className="form-control custom-input font-mono" 
                      value={newServer.port}
                      onChange={(e) => setNewServer({ ...newServer, port: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="row g-3 mb-4">
                  <div className="col-6">
                    <label className="form-label small text-muted">Initial Weight</label>
                    <input 
                      type="number" 
                      className="form-control custom-input font-mono" 
                      value={newServer.weight}
                      min="1" max="100"
                      onChange={(e) => setNewServer({ ...newServer, weight: parseInt(e.target.value) })}
                    />
                  </div>
                  <div className="col-6">
                    <label className="form-label small text-muted">Max Conns Limit</label>
                    <input 
                      type="number" 
                      className="form-control custom-input font-mono" 
                      value={newServer.maxConnections}
                      onChange={(e) => setNewServer({ ...newServer, maxConnections: parseInt(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-action-secondary" onClick={() => setIsAddModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-action-primary">
                    Register Node
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

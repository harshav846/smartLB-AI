import React, { useState, useEffect } from 'react';
import { Server, RefreshCw, X, CheckCircle2, AlertTriangle, XCircle, Cpu, ShieldCheck } from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function ServicesModal({ isOpen, onClose }) {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchHealth = async () => {
    setLoading(true);
    try {
      const data = await SmartLBApi.checkServicesHealth();
      setServices(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchHealth();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const upCount = services.filter(s => s.status === 'UP').length;

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
      <div className="modal-dialog modal-dialog-centered modal-lg">
        <div className="modal-content modal-content-glass p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center gap-2">
              <Server size={20} className="text-cyan" />
              <h5 className="modal-title fw-bold text-white mb-0">SmartLB-AI Service Mesh Fleet</h5>
              <span className="badge-custom badge-emerald font-mono ms-2">
                {upCount}/{services.length} Nodes Active
              </span>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          <p className="text-muted small mb-3">
            Direct telemetry probes targeting all 8 internal microservices and 5 backend instances.
          </p>

          <div className="table-responsive mb-3" style={{ maxHeight: '420px' }}>
            <table className="custom-table font-mono" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Node</th>
                  <th>Port</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Ping</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => {
                  const isUp = s.status === 'UP';
                  const isDegraded = s.status === 'DEGRADED';
                  return (
                    <tr key={s.key}>
                      <td className="text-white fw-semibold">{s.name}</td>
                      <td><span className="badge-custom badge-cyan">Port {s.port}</span></td>
                      <td className="text-muted">{s.port === 8000 ? 'AI Inference' : s.port === 8080 ? 'Ingress Proxy' : s.port >= 5001 ? 'Target Worker' : 'Core Microservice'}</td>
                      <td>
                        <span className={`badge-custom ${isUp ? 'badge-emerald' : isDegraded ? 'badge-amber' : 'badge-rose'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td className={isUp ? 'text-emerald' : 'text-muted'}>
                        {s.latencyMs > 0 ? `${s.latencyMs}ms` : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="d-flex justify-content-between align-items-center pt-2 border-top border-secondary" style={{ borderColor: 'var(--border-color)' }}>
            <button 
              onClick={fetchHealth} 
              disabled={loading}
              className="btn btn-action-secondary small"
            >
              <RefreshCw size={14} className={loading ? 'spinner-border spinner-border-sm' : ''} />
              <span>{loading ? 'Probing...' : 'Refresh Health'}</span>
            </button>
            <button type="button" className="btn btn-action-primary small" onClick={onClose}>
              Close Inspector
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  Globe, 
  Plus, 
  ShieldCheck, 
  Trash2, 
  ExternalLink, 
  Sliders, 
  Search, 
  CheckCircle2, 
  AlertTriangle,
  Play
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function WebsitesView({ setActiveTab }) {
  const [websites, setWebsites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newSite, setNewSite] = useState({
    name: '',
    domain: '',
    protocol: 'HTTPS',
    targetPort: 443,
    algorithm: 'AI_ADAPTIVE',
    healthCheckPath: '/health',
    sslEnabled: true
  });

  const loadWebsites = async () => {
    setLoading(true);
    try {
      const data = await SmartLBApi.getWebsites();
      setWebsites(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWebsites();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newSite.name || !newSite.domain) return;
    await SmartLBApi.createWebsite(newSite);
    setIsModalOpen(false);
    setNewSite({
      name: '',
      domain: '',
      protocol: 'HTTPS',
      targetPort: 443,
      algorithm: 'AI_ADAPTIVE',
      healthCheckPath: '/health',
      sslEnabled: true
    });
    loadWebsites();
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this website config?')) {
      await SmartLBApi.deleteWebsite(id);
      loadWebsites();
    }
  };

  const filteredSites = websites.filter(w => 
    w.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    w.domain.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">Tenant Websites & Domains</h1>
            <span className="badge-custom badge-cyan font-mono">{websites.length} Configured</span>
          </div>
          <p className="text-muted small mb-0">
            Define hostnames, SSL termination, and routing policies managed by the SmartLB cluster.
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn btn-action-primary small"
        >
          <Plus size={16} /> Add Website
        </button>
      </div>

      {/* Filter and Search */}
      <div className="glass-panel p-3 mb-4 d-flex justify-content-between align-items-center">
        <div className="d-flex align-items-center gap-2 w-50">
          <Search size={16} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search websites by name or domain..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control custom-input"
          />
        </div>
        <div className="text-muted small font-mono">
          Showing {filteredSites.length} of {websites.length} websites
        </div>
      </div>

      {/* Websites Grid */}
      <div className="row g-4">
        {filteredSites.map((site) => (
          <div key={site.id} className="col-12 col-md-6 col-xl-4">
            <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
              <div>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <h3 className="h6 fw-bold text-white mb-1">{site.name}</h3>
                    <div className="d-flex align-items-center gap-2 font-mono small text-cyan">
                      <Globe size={14} />
                      <span>{site.domain}</span>
                    </div>
                  </div>
                  <span className={`badge-custom ${site.status === 'HEALTHY' ? 'badge-emerald' : 'badge-amber'}`}>
                    {site.status}
                  </span>
                </div>

                <div className="d-flex flex-wrap gap-2 my-3">
                  <span className="badge-custom badge-purple font-mono">
                    {site.algorithm}
                  </span>
                  <span className="badge-custom badge-cyan font-mono">
                    {site.protocol}:{site.targetPort}
                  </span>
                  {site.sslEnabled && (
                    <span className="badge-custom badge-emerald font-mono">
                      <ShieldCheck size={12} /> SSL Active
                    </span>
                  )}
                </div>

                <div className="p-3 rounded-3 mb-3" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid var(--border-color)' }}>
                  <div className="d-flex justify-content-between small text-muted font-mono mb-1">
                    <span>Health Endpoint:</span>
                    <span className="text-white">{site.healthCheckPath}</span>
                  </div>
                  <div className="d-flex justify-content-between small text-muted font-mono mb-1">
                    <span>24h Ingress Requests:</span>
                    <span className="text-cyan">{site.totalRequests24h?.toLocaleString() || '1,200,000'}</span>
                  </div>
                  <div className="d-flex justify-content-between small text-muted font-mono">
                    <span>Avg Latency:</span>
                    <span className="text-emerald">{site.avgLatencyMs || '2.1'}ms</span>
                  </div>
                </div>
              </div>

              <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary" style={{ borderColor: 'var(--border-color)' }}>
                <button 
                  onClick={() => setActiveTab('lb-config')}
                  className="btn btn-action-secondary small py-1 px-2"
                >
                  <Sliders size={14} /> Algorithm Config
                </button>
                <div className="d-flex gap-2">
                  <button 
                    onClick={() => setActiveTab('simulator')}
                    className="btn btn-action-secondary small py-1 px-2 text-cyan"
                    title="Test traffic on this domain"
                  >
                    <Play size={14} /> Test
                  </button>
                  <button 
                    onClick={() => handleDelete(site.id)}
                    className="btn btn-action-danger small py-1 px-2"
                    title="Delete website"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredSites.length === 0 && (
          <div className="col-12">
            <div className="glass-panel p-5 text-center text-muted">
              No websites match your filter criteria.
            </div>
          </div>
        )}
      </div>

      {/* Add Website Modal */}
      {isModalOpen && (
        <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.75)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content modal-content-glass p-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="modal-title fw-bold text-white">Add Tenant Website</h5>
                <button type="button" className="btn-close btn-close-white" onClick={() => setIsModalOpen(false)}></button>
              </div>

              <form onSubmit={handleCreate}>
                <div className="mb-3">
                  <label className="form-label small text-muted">Website / Application Name</label>
                  <input 
                    type="text" 
                    required 
                    className="form-control custom-input" 
                    placeholder="e.g. Production Payment Gateway"
                    value={newSite.name}
                    onChange={(e) => setNewSite({ ...newSite, name: e.target.value })}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label small text-muted">Domain / Hostname</label>
                  <input 
                    type="text" 
                    required 
                    className="form-control custom-input" 
                    placeholder="e.g. api.acme-production.io"
                    value={newSite.domain}
                    onChange={(e) => setNewSite({ ...newSite, domain: e.target.value })}
                  />
                </div>

                <div className="row g-3 mb-3">
                  <div className="col-6">
                    <label className="form-label small text-muted">Protocol</label>
                    <select 
                      className="form-select custom-input"
                      value={newSite.protocol}
                      onChange={(e) => setNewSite({ ...newSite, protocol: e.target.value })}
                    >
                      <option value="HTTPS">HTTPS</option>
                      <option value="HTTP">HTTP</option>
                    </select>
                  </div>
                  <div className="col-6">
                    <label className="form-label small text-muted">Target Port</label>
                    <input 
                      type="number" 
                      className="form-control custom-input" 
                      value={newSite.targetPort}
                      onChange={(e) => setNewSite({ ...newSite, targetPort: e.target.value })}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small text-muted">Load Balancing Strategy</label>
                  <select 
                    className="form-select custom-input font-mono"
                    value={newSite.algorithm}
                    onChange={(e) => setNewSite({ ...newSite, algorithm: e.target.value })}
                  >
                    <option value="AI_ADAPTIVE">AI_ADAPTIVE (FastAPI Scikit ML Scorer)</option>
                    <option value="ROUND_ROBIN">ROUND_ROBIN (Standard Cycle)</option>
                    <option value="WEIGHTED_ROUND_ROBIN">WEIGHTED_ROUND_ROBIN (Capacity Ratio)</option>
                    <option value="LEAST_CONNECTIONS">LEAST_CONNECTIONS (Fewest Active Conns)</option>
                    <option value="IP_HASH">IP_HASH (Client Affinity)</option>
                  </select>
                </div>

                <div className="mb-3">
                  <label className="form-label small text-muted">Health Check Path</label>
                  <input 
                    type="text" 
                    className="form-control custom-input font-mono" 
                    placeholder="/health or /actuator/health"
                    value={newSite.healthCheckPath}
                    onChange={(e) => setNewSite({ ...newSite, healthCheckPath: e.target.value })}
                  />
                </div>

                <div className="form-check form-switch mb-4">
                  <input 
                    className="form-check-input" 
                    type="checkbox" 
                    id="sslCheck"
                    checked={newSite.sslEnabled}
                    onChange={(e) => setNewSite({ ...newSite, sslEnabled: e.target.checked })}
                  />
                  <label className="form-check-label text-muted small" htmlFor="sslCheck">
                    Enable SSL / TLS Auto-Certificate
                  </label>
                </div>

                <div className="d-flex justify-content-end gap-2">
                  <button type="button" className="btn btn-action-secondary" onClick={() => setIsModalOpen(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-action-primary">
                    Create Website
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

import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Search, 
  Filter, 
  Pause, 
  Play, 
  Download, 
  Trash2, 
  Clock, 
  ShieldCheck, 
  AlertTriangle,
  Server,
  Layers
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function MonitoringLogsView() {
  const [logs, setLogs] = useState([]);
  const [isStreaming, setIsStreaming] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [summary, setSummary] = useState(null);

  const fetchLogs = async () => {
    const data = await SmartLBApi.getRecentLogs(50);
    setLogs(data);
    const sum = await SmartLBApi.getMonitoringSummary();
    setSummary(sum);
  };

  useEffect(() => {
    fetchLogs();
    const interval = setInterval(() => {
      if (isStreaming) {
        fetchLogs();
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [isStreaming]);

  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      log.clientIp.includes(searchQuery) ||
      log.targetServer.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    if (statusFilter === '2XX') return log.statusCode >= 200 && log.statusCode < 300;
    if (statusFilter === '4XX') return log.statusCode >= 400 && log.statusCode < 500;
    if (statusFilter === '5XX') return log.statusCode >= 500;

    return true;
  });

  const handleExportJson = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(logs, null, 2))}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `smartlb_access_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">Monitoring & Real-time Request Logs</h1>
            <span className={`status-dot ${isStreaming ? 'online' : 'degraded'}`}></span>
            <span className="badge-custom badge-cyan font-mono">
              {isStreaming ? 'Live Stream Active' : 'Stream Paused'}
            </span>
          </div>
          <p className="text-muted small mb-0">
            Real-time proxy telemetry, latency distribution percentiles, and request dispatch logs.
          </p>
        </div>

        <div className="d-flex gap-2">
          <button 
            onClick={() => setIsStreaming(!isStreaming)} 
            className="btn btn-action-secondary small"
          >
            {isStreaming ? <Pause size={14} /> : <Play size={14} />}
            <span>{isStreaming ? 'Pause Stream' : 'Resume Stream'}</span>
          </button>
          <button onClick={handleExportJson} className="btn btn-action-secondary small">
            <Download size={14} /> Export JSON
          </button>
        </div>
      </div>

      {/* Latency & Health Percentile Cards */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">P50 Median Latency</div>
            <div className="h3 fw-bold font-mono text-cyan mb-0">1.82 ms</div>
            <span className="text-emerald small font-mono">Nominal target &lt; 5ms</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">P95 Latency</div>
            <div className="h3 fw-bold font-mono text-violet mb-0">{summary ? summary.p95LatencyMs : '4.8'} ms</div>
            <span className="text-muted small font-mono">95% of all traffic</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">P99 Latency</div>
            <div className="h3 fw-bold font-mono text-amber mb-0">{summary ? summary.p99LatencyMs : '9.2'} ms</div>
            <span className="text-muted small font-mono">Tail latency edge</span>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">Success Ratio</div>
            <div className="h3 fw-bold font-mono text-emerald mb-0">99.98%</div>
            <span className="text-emerald small font-mono">0.02% error rate</span>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-panel p-3 mb-4 d-flex flex-column flex-md-row justify-content-between align-items-center gap-3">
        <div className="d-flex align-items-center gap-2 w-100 w-md-50">
          <Search size={16} className="text-muted" />
          <input 
            type="text" 
            placeholder="Search by path, IP address, or backend server..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="form-control custom-input"
          />
        </div>

        <div className="d-flex align-items-center gap-2 w-100 w-md-auto justify-content-end">
          <span className="text-muted small">Status:</span>
          {['ALL', '2XX', '4XX', '5XX'].map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`btn btn-action-secondary py-1 px-3 small ${statusFilter === filter ? 'text-cyan border-info' : ''}`}
              style={{
                borderColor: statusFilter === filter ? 'var(--accent-cyan)' : 'var(--border-color)',
                backgroundColor: statusFilter === filter ? 'rgba(0, 240, 255, 0.1)' : 'transparent'
              }}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Live Log Table */}
      <div className="glass-panel p-0 overflow-hidden">
        <div className="table-responsive" style={{ maxHeight: '550px' }}>
          <table className="custom-table">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>Method</th>
                <th>Path</th>
                <th>Status</th>
                <th>Client IP</th>
                <th>Target Node</th>
                <th>Latency</th>
                <th>Reason</th>
              </tr>
            </thead>
            <tbody className="font-mono" style={{ fontSize: '0.82rem' }}>
              {filteredLogs.map((log) => {
                const is2xx = log.statusCode >= 200 && log.statusCode < 300;
                const is5xx = log.statusCode >= 500;
                return (
                  <tr key={log.id}>
                    <td className="text-muted">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td>
                      <span className={`badge-custom ${log.method === 'GET' ? 'badge-cyan' : log.method === 'POST' ? 'badge-purple' : 'badge-amber'}`}>
                        {log.method}
                      </span>
                    </td>
                    <td className="text-white fw-semibold">
                      {log.path}
                    </td>
                    <td>
                      <span className={`badge-custom ${is2xx ? 'badge-emerald' : is5xx ? 'badge-rose' : 'badge-amber'}`}>
                        {log.statusCode}
                      </span>
                    </td>
                    <td className="text-muted">
                      {log.clientIp}
                    </td>
                    <td className="text-cyan">
                      {log.targetServer}
                    </td>
                    <td>
                      <span className={log.latencyMs > 10 ? 'text-rose' : 'text-emerald'}>
                        {log.latencyMs} ms
                      </span>
                    </td>
                    <td className="text-muted small font-sans">
                      {log.decisionReason || 'AI optimal node'}
                    </td>
                  </tr>
                );
              })}

              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan="8" className="text-center p-5 text-muted">
                    No log events match the current filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

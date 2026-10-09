import React, { useState, useEffect, useRef } from 'react';
import { 
  Zap, 
  Play, 
  Square, 
  RotateCcw, 
  Send, 
  Server, 
  Activity, 
  BarChart2, 
  ShieldAlert,
  Radio,
  Clock
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function TrafficSimulatorView() {
  const [isRunningContinuous, setIsRunningContinuous] = useState(false);
  const [requestRate, setRequestRate] = useState(5); // req per sec
  const [singleRequest, setSingleRequest] = useState({
    method: 'GET',
    path: '/api/v1/products/item-42',
    clientIp: '192.168.1.105',
    tenantId: 'tenant-ecommerce'
  });
  const [lastResponse, setLastResponse] = useState(null);
  const [stats, setStats] = useState({
    totalSent: 0,
    successCount: 0,
    errorCount: 0,
    avgLatency: 0
  });

  // Track distribution across the 5 backend ports
  const [serverHits, setServerHits] = useState({
    '5001': 0,
    '5002': 0,
    '5003': 0,
    '5004': 0,
    '5005': 0
  });

  const continuousTimerRef = useRef(null);

  const fireOneRequest = async (pathOverride = null) => {
    const p = pathOverride || singleRequest.path;
    const res = await SmartLBApi.sendTrafficRequest({
      clientIp: singleRequest.clientIp || `192.168.1.${Math.floor(Math.random() * 200)}`,
      path: p,
      tenantId: singleRequest.tenantId
    });

    setLastResponse(res);
    setStats(prev => {
      const nextTotal = prev.totalSent + 1;
      const isSuccess = res.status >= 200 && res.status < 400;
      const nextSuccess = isSuccess ? prev.successCount + 1 : prev.successCount;
      const nextErr = isSuccess ? prev.errorCount : prev.errorCount + 1;
      const nextAvg = parseFloat(((prev.avgLatency * prev.totalSent + res.latencyMs) / nextTotal).toFixed(2));
      return {
        totalSent: nextTotal,
        successCount: nextSuccess,
        errorCount: nextErr,
        avgLatency: nextAvg
      };
    });

    // Update server hits
    if (res.port) {
      const portKey = String(res.port);
      setServerHits(prev => ({
        ...prev,
        [portKey]: (prev[portKey] || 0) + 1
      }));
    } else {
      // Extract port from target string if present
      const match = res.handledBy?.match(/500[1-5]/);
      if (match) {
        setServerHits(prev => ({
          ...prev,
          [match[0]]: (prev[match[0]] || 0) + 1
        }));
      }
    }
  };

  const handleBurst = async (count = 15) => {
    for (let i = 0; i < count; i++) {
      fireOneRequest(`/api/v1/catalog/item-${Math.floor(Math.random() * 100)}`);
    }
  };

  useEffect(() => {
    if (isRunningContinuous) {
      const intervalMs = Math.round(1000 / requestRate);
      continuousTimerRef.current = setInterval(() => {
        fireOneRequest(`/api/v1/load-sim/req-${Math.floor(Math.random() * 1000)}`);
      }, intervalMs);
    } else {
      if (continuousTimerRef.current) clearInterval(continuousTimerRef.current);
    }
    return () => {
      if (continuousTimerRef.current) clearInterval(continuousTimerRef.current);
    };
  }, [isRunningContinuous, requestRate]);

  const handleResetCounters = () => {
    setStats({ totalSent: 0, successCount: 0, errorCount: 0, avgLatency: 0 });
    setServerHits({ '5001': 0, '5002': 0, '5003': 0, '5004': 0, '5005': 0 });
    setLastResponse(null);
  };

  const totalHits = Object.values(serverHits).reduce((a, b) => a + b, 0) || 1;

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">Traffic Generator & Proxy Bench</h1>
            <span className="badge-custom badge-cyan font-mono">Real-Time Ingress Tester</span>
          </div>
          <p className="text-muted small mb-0">
            Simulate client traffic spikes, observe dynamic load distribution, and verify server failover behavior.
          </p>
        </div>

        <button onClick={handleResetCounters} className="btn btn-action-secondary small">
          <RotateCcw size={14} /> Reset Test Metrics
        </button>
      </div>

      {/* Stats Bar */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">Simulated Requests Sent</div>
            <div className="h3 fw-bold font-mono text-cyan mb-0">{stats.totalSent}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">HTTP 200 OK Delivered</div>
            <div className="h3 fw-bold font-mono text-emerald mb-0">{stats.successCount}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">Errors / Degraded (5xx)</div>
            <div className="h3 fw-bold font-mono text-rose mb-0">{stats.errorCount}</div>
          </div>
        </div>
        <div className="col-6 col-md-3">
          <div className="glass-panel p-3">
            <div className="text-muted small mb-1">Average Response Latency</div>
            <div className="h3 fw-bold font-mono text-violet mb-0">{stats.avgLatency} ms</div>
          </div>
        </div>
      </div>

      {/* Fleet Traffic Distribution Visualizer */}
      <div className="glass-panel p-4 mb-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <h3 className="h6 fw-bold text-white mb-0 d-flex align-items-center gap-2">
            <BarChart2 size={18} className="text-cyan" /> Backend Fleet Request Distribution (Real-Time)
          </h3>
          <span className="text-muted small font-mono">{stats.totalSent} Total Handled</span>
        </div>

        <div className="row g-3">
          {[
            { port: '5001', name: 'backend-instance-01', color: 'var(--accent-cyan)' },
            { port: '5002', name: 'backend-instance-02', color: 'var(--accent-blue)' },
            { port: '5003', name: 'backend-instance-03', color: 'var(--accent-violet)' },
            { port: '5004', name: 'backend-instance-04', color: 'var(--accent-emerald)' },
            { port: '5005', name: 'backend-instance-05', color: 'var(--accent-amber)' },
          ].map((item) => {
            const count = serverHits[item.port] || 0;
            const pct = stats.totalSent > 0 ? Math.round((count / stats.totalSent) * 100) : 0;
            return (
              <div key={item.port} className="col-12 col-md">
                <div className="p-3 rounded-3" style={{ background: 'rgba(0, 0, 0, 0.3)', border: '1px solid var(--border-color)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="font-mono text-white small fw-bold">Port {item.port}</span>
                    <span className="font-mono small text-muted">{pct}%</span>
                  </div>
                  <div className="text-muted small font-mono mb-2" style={{ fontSize: '0.72rem' }}>
                    {item.name}
                  </div>
                  <div className="load-progress-bar mb-2">
                    <div 
                      className="load-progress-fill" 
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between font-mono small" style={{ fontSize: '0.74rem' }}>
                    <span className="text-muted">Requests:</span>
                    <span className="text-white fw-bold">{count}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Control Bench: Single Dispatch & Continuous Load */}
      <div className="row g-4">
        {/* Continuous Stream Bench */}
        <div className="col-12 col-lg-6">
          <div className="glass-panel p-4 h-100">
            <h3 className="h6 fw-bold text-white mb-2 d-flex align-items-center gap-2">
              <Zap size={16} className="text-cyan" /> Automated Load Stream Generator
            </h3>
            <p className="text-secondary small mb-3">
              Generate sustained continuous traffic into the proxy or fire burst waves.
            </p>

            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <label className="form-label small text-muted mb-0">Rate: {requestRate} requests / second</label>
                <span className="badge-custom badge-cyan font-mono">{requestRate * 60} RPM</span>
              </div>
              <input 
                type="range" 
                className="form-range" 
                min="1" max="25" step="1"
                disabled={isRunningContinuous}
                value={requestRate}
                onChange={(e) => setRequestRate(parseInt(e.target.value))}
              />
            </div>

            <div className="d-flex gap-3 mb-4">
              <button 
                onClick={() => setIsRunningContinuous(!isRunningContinuous)}
                className={`btn w-50 ${isRunningContinuous ? 'btn-action-danger' : 'btn-action-primary'}`}
              >
                {isRunningContinuous ? (
                  <>
                    <Square size={16} /> Stop Continuous Stream
                  </>
                ) : (
                  <>
                    <Play size={16} /> Start Continuous Load
                  </>
                )}
              </button>

              <button 
                onClick={() => handleBurst(20)}
                disabled={isRunningContinuous}
                className="btn btn-action-secondary w-50"
              >
                <Zap size={16} /> Fire 20 Request Burst
              </button>
            </div>

            <div className="p-3 rounded-3" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)' }}>
              <span className="text-muted small font-mono">
                {isRunningContinuous ? (
                  <span className="text-emerald d-flex align-items-center gap-2">
                    <Radio size={14} className="text-emerald" /> Continuous traffic active at {requestRate} req/sec...
                  </span>
                ) : (
                  'Generator is currently idle. Click Start Continuous Load to initiate traffic.'
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Single Request Dispatcher & Inspector */}
        <div className="col-12 col-lg-6">
          <div className="glass-panel p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <h3 className="h6 fw-bold text-white mb-2 d-flex align-items-center gap-2">
                <Send size={16} className="text-cyan" /> Manual Request Dispatcher
              </h3>
              <p className="text-secondary small mb-3">
                Send a single custom HTTP proxy request to inspect the routing decision.
              </p>

              <div className="row g-2 mb-3">
                <div className="col-3">
                  <select 
                    className="form-select custom-input font-mono"
                    value={singleRequest.method}
                    onChange={(e) => setSingleRequest({ ...singleRequest, method: e.target.value })}
                  >
                    <option value="GET">GET</option>
                    <option value="POST">POST</option>
                  </select>
                </div>
                <div className="col-9">
                  <input 
                    type="text" 
                    className="form-control custom-input font-mono" 
                    value={singleRequest.path}
                    onChange={(e) => setSingleRequest({ ...singleRequest, path: e.target.value })}
                  />
                </div>
              </div>

              <button 
                onClick={() => fireOneRequest()}
                className="btn btn-action-primary w-100 mb-3"
              >
                <Send size={14} /> Send Manual Request
              </button>

              {lastResponse && (
                <div className="p-3 rounded-3 font-mono small" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-color)' }}>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Status:</span>
                    <span className={lastResponse.status === 200 ? 'text-emerald fw-bold' : 'text-rose fw-bold'}>
                      {lastResponse.status} OK
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span className="text-muted">Dispatched To:</span>
                    <span className="text-cyan fw-bold">{lastResponse.handledBy || 'backend-instance'}</span>
                  </div>
                  <div className="d-flex justify-content-between">
                    <span className="text-muted">Roundtrip Latency:</span>
                    <span className="text-emerald">{lastResponse.latencyMs} ms</span>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-2 text-muted small font-mono" style={{ fontSize: '0.72rem' }}>
              Traffic maps through Transparent Proxy <code>/proxy/**</code> into target Spring Boot nodes.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

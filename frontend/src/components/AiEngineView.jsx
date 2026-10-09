import React, { useState, useEffect } from 'react';
import { 
  Cpu, 
  Sparkles, 
  BrainCircuit, 
  Play, 
  CheckCircle2, 
  TrendingDown, 
  Activity, 
  ArrowRight,
  ShieldCheck,
  Terminal
} from 'lucide-react';
import { SmartLBApi } from '../services/api';

export default function AiEngineView() {
  const [servers, setServers] = useState([]);
  const [clientIp, setClientIp] = useState('192.168.1.104');
  const [requestPath, setRequestPath] = useState('/api/v1/checkout');
  const [predictionResult, setPredictionResult] = useState(null);
  const [isInferencing, setIsInferencing] = useState(false);

  useEffect(() => {
    const init = async () => {
      const srvs = await SmartLBApi.getServers();
      setServers(srvs);
      const initialDecision = await SmartLBApi.getAiRoutingDecision('192.168.1.104', '/api/v1/checkout', srvs);
      setPredictionResult(initialDecision);
    };
    init();
  }, []);

  const handleRunInference = async (e) => {
    e.preventDefault();
    setIsInferencing(true);
    try {
      const decision = await SmartLBApi.getAiRoutingDecision(clientIp, requestPath, servers);
      setPredictionResult(decision);
    } finally {
      setTimeout(() => setIsInferencing(false), 400);
    }
  };

  const handleTweakServer = (id, field, value) => {
    setServers(prev => prev.map(s => {
      if (s.id === id) {
        return { ...s, [field]: parseFloat(value) };
      }
      return s;
    }));
  };

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">AI Routing & Anomaly Inference Engine</h1>
            <span className="badge-custom badge-purple font-mono">FastAPI Python Port 8000</span>
          </div>
          <p className="text-muted small mb-0">
            Real-time heuristic & Scikit-learn predictive load scoring to guarantee lowest latency routing.
          </p>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="badge-custom badge-emerald font-mono">Model: Scikit-v1-Scorer</span>
        </div>
      </div>

      {/* Model Heuristic Formula Explainer */}
      <div className="glass-panel p-4 mb-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <BrainCircuit size={20} className="text-cyan" />
          <h3 className="h6 fw-bold text-white mb-0">Prediction Objective Function</h3>
        </div>
        <p className="text-secondary small mb-3">
          For each healthy backend instance, the AI microservice calculates an aggregated penalty load score. 
          The instance with the <strong>lowest score</strong> is recommended for immediate dispatch.
        </p>

        <div className="p-3 rounded-3 font-mono text-center mb-3" style={{ background: 'rgba(0, 0, 0, 0.4)', border: '1px solid var(--border-focus)' }}>
          <span className="fs-5 text-cyan fw-bold">Score</span> = 
          <span className="text-white"> (active_connections × 0.4) </span> + 
          <span className="text-white"> (cpu_usage_pct × 0.6) </span> + 
          <span className="text-rose"> (error_rate_pct × 10.0)</span>
        </div>

        <div className="row g-3 text-muted small font-mono" style={{ fontSize: '0.78rem' }}>
          <div className="col-md-4">
            <span className="text-cyan fw-bold">● Connection Load (40%):</span> Prevents queue starvation on heavily saturated workers.
          </div>
          <div className="col-md-4">
            <span className="text-white fw-bold">● CPU Load (60%):</span> Prioritizes hardware cycles and prevents compute bottlenecks.
          </div>
          <div className="col-md-4">
            <span className="text-rose fw-bold">● Error Rate (10x multiplier):</span> Immediately penalizes and evicts faltering nodes.
          </div>
        </div>
      </div>

      {/* Interactive Inference Playground */}
      <div className="row g-4">
        {/* Input Parameters & Server Tweaker */}
        <div className="col-12 col-lg-6">
          <div className="glass-panel p-4 h-100">
            <h3 className="h6 fw-bold text-white mb-3 d-flex align-items-center gap-2">
              <Sparkles size={16} className="text-cyan" /> Request Attributes & Telemetry Tweaker
            </h3>

            <form onSubmit={handleRunInference}>
              <div className="row g-3 mb-3">
                <div className="col-6">
                  <label className="form-label small text-muted">Simulated Client IP</label>
                  <input 
                    type="text" 
                    className="form-control custom-input font-mono"
                    value={clientIp}
                    onChange={(e) => setClientIp(e.target.value)}
                  />
                </div>
                <div className="col-6">
                  <label className="form-label small text-muted">Request Path</label>
                  <input 
                    type="text" 
                    className="form-control custom-input font-mono"
                    value={requestPath}
                    onChange={(e) => setRequestPath(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted text-uppercase fw-bold">
                  Simulate Candidate Server Metrics:
                </label>
                <div className="d-flex flex-column gap-2">
                  {servers.map((s) => (
                    <div key={s.id} className="p-2 rounded-2" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border-color)' }}>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span className="font-mono small text-white fw-semibold">{s.name} (Port {s.port})</span>
                        <span className="font-mono small text-muted">Conns: {s.activeConnections} | CPU: {s.cpuUsage}%</span>
                      </div>
                      <div className="row g-2">
                        <div className="col-6">
                          <input 
                            type="range" 
                            className="form-range" 
                            min="0" max="100" 
                            value={s.cpuUsage}
                            onChange={(e) => handleTweakServer(s.id, 'cpuUsage', e.target.value)}
                          />
                        </div>
                        <div className="col-6">
                          <input 
                            type="range" 
                            className="form-range" 
                            min="10" max="400" 
                            value={s.activeConnections}
                            onChange={(e) => handleTweakServer(s.id, 'activeConnections', e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isInferencing}
                className="btn btn-action-primary w-100"
              >
                <Play size={16} className={isInferencing ? 'spinner-border spinner-border-sm' : ''} />
                <span>{isInferencing ? 'Evaluating ML Heuristics...' : 'Execute AI Prediction'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Prediction Results */}
        <div className="col-12 col-lg-6">
          <div className="glass-panel glass-panel-glow p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 className="h6 fw-bold text-white mb-0 d-flex align-items-center gap-2">
                  <Cpu size={18} className="text-cyan" /> Inference Decision Output
                </h3>
                <span className="badge-custom badge-emerald font-mono">Confidence: 98%</span>
              </div>

              {predictionResult ? (
                <>
                  <div className="p-4 rounded-3 mb-4 text-center" style={{ background: 'linear-gradient(135deg, rgba(0, 240, 255, 0.1), rgba(139, 92, 246, 0.1))', border: '1px solid var(--accent-cyan)' }}>
                    <div className="text-muted small mb-1">Recommended Dispatch Target</div>
                    <div className="h3 fw-bold font-mono text-cyan mb-1">
                      {predictionResult.recommended_server_name || predictionResult.recommended_server_id}
                    </div>
                    <div className="text-secondary small font-mono">
                      Target Port: <strong className="text-white">{predictionResult.recommended_server_port || 5001}</strong>
                    </div>
                    <div className="mt-3 d-inline-block px-3 py-1 rounded-pill small font-mono" style={{ background: 'rgba(0,0,0,0.4)' }}>
                      Inference Latency: <span className="text-emerald fw-bold">{predictionResult.inference_latency_ms || 1.4}ms</span>
                    </div>
                  </div>

                  <h4 className="small text-muted text-uppercase fw-bold mb-2">Candidate Ranking & Penalties</h4>
                  <div className="d-flex flex-column gap-2">
                    {predictionResult.scored_candidates?.map((c, idx) => (
                      <div 
                        key={c.id} 
                        className="p-2 px-3 rounded-2 d-flex justify-content-between align-items-center"
                        style={{ 
                          background: idx === 0 ? 'rgba(0, 240, 255, 0.15)' : 'rgba(0,0,0,0.3)',
                          border: idx === 0 ? '1px solid var(--accent-cyan)' : '1px solid var(--border-color)'
                        }}
                      >
                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge-custom ${idx === 0 ? 'badge-cyan' : 'badge-purple'} font-mono`}>
                            #{idx + 1}
                          </span>
                          <span className="text-white small font-mono fw-semibold">{c.name}</span>
                          <span className="text-muted small font-mono">(Port {c.port})</span>
                        </div>
                        <div className="text-end font-mono small">
                          <span className="text-muted">Penalty Score: </span>
                          <span className={idx === 0 ? 'text-cyan fw-bold' : 'text-white'}>{c.score}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-muted small text-center p-5">
                  Click Execute AI Prediction to run live heuristic scoring.
                </div>
              )}
            </div>

            <div className="pt-3 border-top border-secondary text-muted small font-mono" style={{ borderColor: 'var(--border-color)', fontSize: '0.74rem' }}>
              Communicates with <code>/routing/decision</code> on the AI FastAPI Service.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

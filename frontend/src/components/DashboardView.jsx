import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Activity, 
  Server, 
  Clock, 
  AlertCircle, 
  ShieldCheck, 
  TrendingUp, 
  Cpu, 
  ArrowUpRight, 
  Globe,
  Radio,
  Play
} from 'lucide-react';
import { SmartLBApi } from '../services/api';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export default function DashboardView({ setActiveTab }) {
  const [summary, setSummary] = useState(null);
  const [servers, setServers] = useState([]);
  const [latestAiDecision, setLatestAiDecision] = useState(null);
  const [chartData, setChartData] = useState({
    labels: ['12:00', '12:05', '12:10', '12:15', '12:20', '12:25', '12:30', '12:35'],
    rps: [1800, 2100, 2450, 2300, 2800, 2650, 3100, 2950],
    latency: [2.8, 2.4, 2.1, 2.3, 1.9, 2.2, 1.8, 1.9]
  });

  const fetchData = async () => {
    try {
      const [sum, srvs, ai] = await Promise.all([
        SmartLBApi.getMonitoringSummary(),
        SmartLBApi.getServers(),
        SmartLBApi.getAiRoutingDecision('192.168.1.100', '/api/v1/checkout')
      ]);
      setSummary(sum);
      setServers(srvs);
      setLatestAiDecision(ai);
    } catch (err) {
      console.error('Error fetching dashboard data', err);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
      // Tick chart data
      setChartData(prev => {
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
        const newRps = Math.floor(2400 + Math.random() * 800 - 400);
        const newLat = parseFloat((1.8 + Math.random() * 0.8).toFixed(2));
        return {
          labels: [...prev.labels.slice(1), timeStr],
          rps: [...prev.rps.slice(1), newRps],
          latency: [...prev.latency.slice(1), newLat]
        };
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const chartConfig = {
    labels: chartData.labels,
    datasets: [
      {
        label: 'Traffic Throughput (RPS)',
        data: chartData.rps,
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.1)',
        tension: 0.4,
        fill: true,
        yAxisID: 'y'
      },
      {
        label: 'Latency (ms)',
        data: chartData.latency,
        borderColor: '#8b5cf6',
        backgroundColor: 'rgba(139, 92, 246, 0.1)',
        tension: 0.4,
        borderDash: [4, 4],
        yAxisID: 'y1'
      }
    ]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index',
      intersect: false
    },
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8',
          font: { family: 'Plus Jakarta Sans', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#0f172a',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1,
        titleColor: '#f8fafc',
        bodyColor: '#cbd5e1'
      }
    },
    scales: {
      x: {
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#64748b' }
      },
      y: {
        type: 'linear',
        display: true,
        position: 'left',
        grid: { color: 'rgba(255, 255, 255, 0.05)' },
        ticks: { color: '#00f0ff' }
      },
      y1: {
        type: 'linear',
        display: true,
        position: 'right',
        grid: { drawOnChartArea: false },
        ticks: { color: '#a78bfa' }
      }
    }
  };

  return (
    <div className="p-4 p-lg-5 animate-fade-in">
      {/* Top Banner / Welcome */}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-start align-items-md-center gap-3 mb-4">
        <div>
          <div className="d-flex align-items-center gap-2">
            <h1 className="h3 fw-bold mb-1 text-white">SmartLB Telemetry Center</h1>
            <span className="badge-custom badge-emerald font-mono">Real-time Stream</span>
          </div>
          <p className="text-muted small mb-0">
            Real-time multi-tenant traffic routing, health monitoring, and AI predictive load distribution.
          </p>
        </div>
        <div className="d-flex gap-2">
          <button onClick={() => setActiveTab('simulator')} className="btn btn-action-primary small">
            <Play size={14} /> Open Traffic Simulator
          </button>
          <button onClick={() => setActiveTab('fleet')} className="btn btn-action-secondary small">
            <Server size={14} /> Manage Fleet
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-xl-3">
          <div className="glass-panel p-3 h-100">
            <div className="d-flex justify-content-between align-items-center text-muted mb-2">
              <span className="small fw-semibold">Current Throughput</span>
              <Activity size={18} className="text-cyan" />
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h2 className="h2 fw-bold font-mono text-cyan mb-0">
                {summary ? summary.currentThroughputRps.toLocaleString() : '2,480'}
              </h2>
              <span className="text-muted small">req/s</span>
            </div>
            <div className="d-flex align-items-center gap-1 mt-2 text-emerald small font-mono">
              <ArrowUpRight size={14} />
              <span>+12.4% vs last hour</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="glass-panel p-3 h-100">
            <div className="d-flex justify-content-between align-items-center text-muted mb-2">
              <span className="small fw-semibold">Average Latency</span>
              <Clock size={18} className="text-violet" />
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h2 className="h2 fw-bold font-mono text-violet mb-0">
                {summary ? summary.avgLatencyMs : '2.14'}
              </h2>
              <span className="text-muted small">ms</span>
            </div>
            <div className="d-flex align-items-center gap-1 mt-2 text-emerald small font-mono">
              <ShieldCheck size={14} />
              <span>P99: {summary ? summary.p99LatencyMs : '9.2'}ms</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="glass-panel p-3 h-100">
            <div className="d-flex justify-content-between align-items-center text-muted mb-2">
              <span className="small fw-semibold">AI Routing Score</span>
              <Cpu size={18} className="text-emerald" />
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h2 className="h2 fw-bold font-mono text-emerald mb-0">
                {summary ? summary.aiOptimizationScore : '99.4'}%
              </h2>
              <span className="badge-custom badge-emerald small">Optimal</span>
            </div>
            <div className="d-flex align-items-center gap-1 mt-2 text-muted small font-mono">
              <span>FastAPI Inference: 1.4ms</span>
            </div>
          </div>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <div className="glass-panel p-3 h-100">
            <div className="d-flex justify-content-between align-items-center text-muted mb-2">
              <span className="small fw-semibold">Fleet Health</span>
              <Server size={18} className="text-amber" />
            </div>
            <div className="d-flex align-items-baseline gap-2">
              <h2 className="h2 fw-bold font-mono text-white mb-0">
                {servers.filter(s => s.status === 'UP').length} / {servers.length || 5}
              </h2>
              <span className="text-muted small">Nodes Online</span>
            </div>
            <div className="d-flex align-items-center gap-1 mt-2 text-muted small font-mono">
              <span>Ports 5001 - 5005 Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Chart & AI Recommendation Row */}
      <div className="row g-4 mb-4">
        {/* Real-time Throughput Chart */}
        <div className="col-12 col-lg-8">
          <div className="glass-panel p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div>
                <h3 className="h6 fw-bold text-white mb-1">Live Ingress Traffic & Latency</h3>
                <span className="text-muted small">Aggregate HTTP traffic handled across all tenant sites</span>
              </div>
              <span className="badge-custom badge-cyan font-mono">
                <Radio size={12} className="text-cyan" /> 3s Stream
              </span>
            </div>
            <div style={{ height: '280px' }}>
              <Line data={chartConfig} options={chartOptions} />
            </div>
          </div>
        </div>

        {/* Real-time AI Decision Card */}
        <div className="col-12 col-lg-4">
          <div className="glass-panel glass-panel-glow p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div className="d-flex align-items-center gap-2">
                  <Cpu size={18} className="text-cyan" />
                  <h3 className="h6 fw-bold text-white mb-0">AI Routing Engine</h3>
                </div>
                <span className="badge-custom badge-purple font-mono">Inference Active</span>
              </div>
              
              <p className="text-secondary small mb-3">
                SmartLB AI calculates server capacity scores using real-time CPU, connections, and error metrics.
              </p>

              {latestAiDecision ? (
                <div className="p-3 rounded-3" style={{ background: 'rgba(0, 0, 0, 0.4)', border: '1px solid var(--border-color)' }}>
                  <div className="text-muted small mb-1">Recommended Target Node</div>
                  <div className="d-flex align-items-center justify-content-between mb-2">
                    <span className="fw-bold font-mono text-cyan fs-5">
                      {latestAiDecision.recommended_server_name}
                    </span>
                    <span className="badge-custom badge-cyan font-mono">
                      Port {latestAiDecision.recommended_server_port}
                    </span>
                  </div>

                  <div className="d-flex justify-content-between small text-muted mb-1 font-mono">
                    <span>Optimization Score:</span>
                    <span className="text-emerald fw-bold">{latestAiDecision.best_score} (Lowest load)</span>
                  </div>
                  <div className="d-flex justify-content-between small text-muted font-mono">
                    <span>Confidence:</span>
                    <span className="text-white">{(latestAiDecision.prediction_confidence * 100).toFixed(0)}%</span>
                  </div>
                </div>
              ) : (
                <div className="text-muted small">Loading AI model scoring...</div>
              )}
            </div>

            <button 
              onClick={() => setActiveTab('ai-engine')} 
              className="btn btn-action-secondary w-100 mt-3 small"
            >
              Inspect AI Inference Model →
            </button>
          </div>
        </div>
      </div>

      {/* Backend Fleet Quick Status Grid */}
      <div className="glass-panel p-4">
        <div className="d-flex justify-content-between align-items-center mb-3">
          <div>
            <h3 className="h6 fw-bold text-white mb-1">Java Backend Fleet (Ports 5001 - 5005)</h3>
            <span className="text-muted small">Cluster instances receiving balanced proxy traffic</span>
          </div>
          <button onClick={() => setActiveTab('fleet')} className="btn btn-action-secondary small py-1 px-3">
            Fleet Console →
          </button>
        </div>

        <div className="row g-3">
          {servers.map((srv) => {
            const isUp = srv.status === 'UP';
            const isDegraded = srv.status === 'DEGRADED';
            return (
              <div key={srv.id} className="col-12 col-md-6 col-lg">
                <div className="p-3 rounded-3 h-100" style={{ background: 'rgba(15, 23, 42, 0.6)', border: '1px solid var(--border-color)' }}>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="fw-bold text-white small font-mono">{srv.name}</span>
                    <span className={`status-dot ${isUp ? 'online' : isDegraded ? 'degraded' : 'offline'}`}></span>
                  </div>

                  <div className="d-flex justify-content-between align-items-baseline mb-2">
                    <span className="badge-custom badge-cyan font-mono" style={{ fontSize: '0.68rem' }}>
                      Port {srv.port}
                    </span>
                    <span className="text-muted small font-mono">
                      Weight: {srv.weight}
                    </span>
                  </div>

                  <div className="mb-2">
                    <div className="d-flex justify-content-between text-muted small font-mono mb-1" style={{ fontSize: '0.72rem' }}>
                      <span>CPU Load</span>
                      <span className={srv.cpuUsage > 75 ? 'text-rose' : 'text-cyan'}>{srv.cpuUsage}%</span>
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

                  <div className="d-flex justify-content-between text-muted small font-mono" style={{ fontSize: '0.72rem' }}>
                    <span>Active Conns:</span>
                    <span className="text-white fw-bold">{srv.activeConnections}</span>
                  </div>
                  <div className="d-flex justify-content-between text-muted small font-mono" style={{ fontSize: '0.72rem' }}>
                    <span>Latency:</span>
                    <span className="text-emerald">{srv.latencyMs}ms</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { 
  LayoutDashboard, 
  Globe, 
  Sliders, 
  Server, 
  Cpu, 
  LineChart, 
  Zap, 
  Settings,
  ShieldCheck,
  Terminal
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'System Dashboard',
      icon: LayoutDashboard,
      badge: 'Live'
    },
    {
      id: 'websites',
      label: 'Tenant Websites',
      icon: Globe,
      badge: '3 Active'
    },
    {
      id: 'lb-config',
      label: 'LB & Algorithms',
      icon: Sliders,
      badge: 'AI Active'
    },
    {
      id: 'fleet',
      label: 'Backend Fleet',
      icon: Server,
      badge: '5 Nodes'
    },
    {
      id: 'ai-engine',
      label: 'AI Routing Engine',
      icon: Cpu,
      badge: 'FastAPI'
    },
    {
      id: 'monitoring',
      label: 'Monitoring & Logs',
      icon: LineChart,
      badge: null
    },
    {
      id: 'simulator',
      label: 'Traffic Simulator',
      icon: Zap,
      badge: 'Interactive'
    },
    {
      id: 'settings',
      label: 'System & Mesh Nodes',
      icon: Settings,
      badge: '13 Ports'
    }
  ];

  return (
    <aside 
      className="col-md-2 p-3 min-vh-100 d-flex flex-column justify-content-between" 
      style={{ 
        backgroundColor: 'var(--bg-secondary)', 
        borderRight: '1px solid var(--border-color)',
        minWidth: '240px'
      }}
    >
      <div>
        <div className="text-uppercase text-muted fw-bold px-3 py-2 small" style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}>
          Operations & Traffic
        </div>

        <nav className="nav flex-column gap-1 mt-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className="btn w-100 text-start px-3 py-2 fw-semibold d-flex align-items-center justify-content-between rounded-3 border-0 transition"
                style={{
                  background: isActive 
                    ? 'linear-gradient(135deg, rgba(0, 240, 255, 0.15), rgba(59, 130, 246, 0.15))' 
                    : 'transparent',
                  color: isActive ? '#00f0ff' : 'var(--text-muted)',
                  border: isActive ? '1px solid rgba(0, 240, 255, 0.3)' : '1px solid transparent'
                }}
              >
                <div className="d-flex align-items-center gap-2">
                  <Icon size={18} className={isActive ? 'text-cyan' : 'text-muted'} />
                  <span className="small">{item.label}</span>
                </div>
                {item.badge && (
                  <span 
                    className="badge rounded-pill font-mono"
                    style={{
                      fontSize: '0.65rem',
                      background: isActive ? 'rgba(0, 240, 255, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                      color: isActive ? '#00f0ff' : '#94a3b8'
                    }}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Tenant & Health Badge */}
      <div className="mt-4 p-3 rounded-3" style={{ background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)' }}>
        <div className="d-flex align-items-center justify-content-between mb-2">
          <span className="small text-muted fw-semibold">Ingress Gateway</span>
          <span className="badge-custom badge-emerald font-mono">Port 8080</span>
        </div>
        <div className="text-secondary small font-mono" style={{ fontSize: '0.72rem' }}>
          Transparent Reverse Proxy & AI Flow Balancing
        </div>
      </div>
    </aside>
  );
}

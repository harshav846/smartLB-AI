import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardView from './components/DashboardView';
import WebsitesView from './components/WebsitesView';
import LoadBalancerConfigView from './components/LoadBalancerConfigView';
import BackendFleetView from './components/BackendFleetView';
import AiEngineView from './components/AiEngineView';
import MonitoringLogsView from './components/MonitoringLogsView';
import TrafficSimulatorView from './components/TrafficSimulatorView';
import SettingsView from './components/SettingsView';
import ServicesModal from './components/ServicesModal';
import AuthModal from './components/AuthModal';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isServicesModalOpen, setIsServicesModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Top Navigation */}
      <Navbar 
        onOpenServicesModal={() => setIsServicesModalOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Workspace Layout */}
      <div className="container-fluid p-0 flex-grow-1">
        <div className="row g-0 min-vh-100">
          {/* Sidebar */}
          <Sidebar 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
          />

          {/* Active View Container */}
          <main className="col-md-10 overflow-auto" style={{ maxHeight: 'calc(100vh - 65px)' }}>
            {activeTab === 'dashboard' && <DashboardView setActiveTab={setActiveTab} />}
            {activeTab === 'websites' && <WebsitesView setActiveTab={setActiveTab} />}
            {activeTab === 'lb-config' && <LoadBalancerConfigView />}
            {activeTab === 'fleet' && <BackendFleetView />}
            {activeTab === 'ai-engine' && <AiEngineView />}
            {activeTab === 'monitoring' && <MonitoringLogsView />}
            {activeTab === 'simulator' && <TrafficSimulatorView />}
            {activeTab === 'settings' && <SettingsView />}
          </main>
        </div>
      </div>

      {/* Slideout / Modals */}
      <ServicesModal 
        isOpen={isServicesModalOpen} 
        onClose={() => setIsServicesModalOpen(false)} 
      />
      <AuthModal 
        isOpen={isAuthModalOpen} 
        onClose={() => setIsAuthModalOpen(false)} 
      />
    </div>
  );
}
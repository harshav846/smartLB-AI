import React, { useState } from 'react';
import { User, ShieldCheck, Lock, Mail, Building, Key, Check } from 'lucide-react';
import { SmartLBApi, getAuthToken, setAuthToken } from '../services/api';

export default function AuthModal({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('admin@acmecloud.io');
  const [password, setPassword] = useState('password123');
  const [orgName, setOrgName] = useState('Acme Cloud Enterprises');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await SmartLBApi.login(email, password);
      setMsg({ type: 'success', text: `Welcome! Authenticated as ${res.user?.role || 'ORG_ADMIN'}` });
      setTimeout(() => {
        onClose();
      }, 1000);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Login failed' });
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await SmartLBApi.register(orgName, email, password);
      setMsg({ type: 'success', text: res.message || 'Tenant registered successfully!' });
      setTimeout(() => {
        setActiveTab('login');
      }, 1200);
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Registration failed' });
    } finally {
      setLoading(false);
    }
  };

  const currentToken = getAuthToken();

  return (
    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.8)' }}>
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content modal-content-glass p-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center gap-2">
              <ShieldCheck size={22} className="text-cyan" />
              <h5 className="modal-title fw-bold text-white mb-0">Tenant Authentication</h5>
            </div>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>

          {/* Tab Selector */}
          <div className="d-flex gap-2 mb-4 p-1 rounded-3" style={{ background: 'rgba(0,0,0,0.4)' }}>
            <button 
              onClick={() => setActiveTab('login')}
              className={`btn w-50 small fw-bold py-1 ${activeTab === 'login' ? 'btn-action-primary' : 'text-muted'}`}
            >
              Sign In
            </button>
            <button 
              onClick={() => setActiveTab('register')}
              className={`btn w-50 small fw-bold py-1 ${activeTab === 'register' ? 'btn-action-primary' : 'text-muted'}`}
            >
              Onboard Organization
            </button>
          </div>

          {msg && (
            <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-danger'} py-2 small mb-3 border-0 rounded-3`}>
              {msg.text}
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleLogin}>
              <div className="mb-3">
                <label className="form-label small text-muted">Admin Email</label>
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-muted">
                    <Mail size={16} />
                  </span>
                  <input 
                    type="email" 
                    required 
                    className="form-control custom-input" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small text-muted">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-muted">
                    <Lock size={16} />
                  </span>
                  <input 
                    type="password" 
                    required 
                    className="form-control custom-input" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-action-primary w-100 mb-3"
              >
                {loading ? 'Authenticating...' : 'Sign In to SmartLB'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister}>
              <div className="mb-3">
                <label className="form-label small text-muted">Organization Name</label>
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-muted">
                    <Building size={16} />
                  </span>
                  <input 
                    type="text" 
                    required 
                    className="form-control custom-input" 
                    placeholder="e.g. Acme Cloud Corp"
                    value={orgName}
                    onChange={(e) => setOrgName(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-3">
                <label className="form-label small text-muted">Organization Admin Email</label>
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-muted">
                    <Mail size={16} />
                  </span>
                  <input 
                    type="email" 
                    required 
                    className="form-control custom-input" 
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="form-label small text-muted">Password</label>
                <div className="input-group">
                  <span className="input-group-text bg-dark border-secondary text-muted">
                    <Lock size={16} />
                  </span>
                  <input 
                    type="password" 
                    required 
                    className="form-control custom-input" 
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="btn btn-action-primary w-100 mb-3"
              >
                {loading ? 'Registering...' : 'Register Organization'}
              </button>
            </form>
          )}

          {/* Active JWT Inspector */}
          <div className="p-3 rounded-3 mt-2 font-mono small" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-color)', fontSize: '0.72rem' }}>
            <div className="d-flex justify-content-between mb-1">
              <span className="text-muted">Auth Service Port:</span>
              <span className="text-cyan">8081 (/api/v1/auth)</span>
            </div>
            <div className="d-flex justify-content-between">
              <span className="text-muted">JWT Token Status:</span>
              <span className={currentToken ? 'text-emerald' : 'text-amber'}>
                {currentToken ? 'Valid JWT Session' : 'Demo Anonymous Token'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

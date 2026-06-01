import React, { useState } from 'react';
import { SystemProvider, useSystem } from './context/SystemContext';
import { Dashboard } from './components/Dashboard';
import { CampaignManager } from './components/CampaignManager';
import { TemplateManager } from './components/TemplateManager';
import { ContactManager } from './components/ContactManager';
import { DeviceSimulator } from './components/DeviceSimulator';
import { Smartphone, Clock, FileText, Users, Server, Layers } from 'lucide-react';
import './App.css';

// Main Application Panel
const AppContent = () => {
  const {
    devices,
    campaigns
  } = useSystem();

  // Navigation tabs
  const [activeTab, setActiveTab] = useState('dashboard');

  // Calculate quick metrics
  const activeDevices = devices.filter(d => d.status === 'online').length;
  const runningCampaigns = campaigns.filter(c => c.status === 'running').length;
  return <div className="app-container">
      {/* 1. Sidebar Nav */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '32px',
          height: '32px',
          borderRadius: '8px',
          background: 'linear-gradient(135deg, var(--color-cyan) 0%, var(--color-purple) 100%)',
          color: '#fff',
          boxShadow: '0 0 10px rgba(6, 182, 212, 0.3)'
        }}>
            <Server size={18} />
          </div>
          <span style={{
          fontSize: '18px',
          fontWeight: '800',
          letterSpacing: '-0.02em',
          background: 'linear-gradient(135deg, #fff 0%, #cbd5e1 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent'
        }}>
            SMS Pool Cloud
          </span>
        </div>

        <nav className="sidebar-menu">
          <button className={`sidebar-item ${activeTab === 'dashboard' ? 'active' : ''}`} onClick={() => setActiveTab('dashboard')}>
            <Layers size={16} />
            <span>Dashboard Overview</span>
          </button>

          <button className={`sidebar-item ${activeTab === 'campaigns' ? 'active' : ''}`} onClick={() => setActiveTab('campaigns')}>
            <Clock size={16} />
            <span>SMS Campaigns</span>
            {runningCampaigns > 0 && <span className="badge badge-busy animate-pulse-dot" style={{
            fontSize: '8px',
            padding: '1px 4px',
            marginLeft: 'auto'
          }}>
                {runningCampaigns} RUNNING
              </span>}
          </button>

          <button className={`sidebar-item ${activeTab === 'templates' ? 'active' : ''}`} onClick={() => setActiveTab('templates')}>
            <FileText size={16} />
            <span>Dynamic Templates</span>
          </button>

          <button className={`sidebar-item ${activeTab === 'contacts' ? 'active' : ''}`} onClick={() => setActiveTab('contacts')}>
            <Users size={16} />
            <span>Contact Directory</span>
          </button>

          <button className={`sidebar-item ${activeTab === 'devices' ? 'active' : ''}`} onClick={() => setActiveTab('devices')}>
            <Smartphone size={16} />
            <span>Connected Devices</span>
            <span className="badge badge-online" style={{
            fontSize: '8px',
            padding: '1px 4px',
            marginLeft: 'auto'
          }}>
              {activeDevices} ON
            </span>
          </button>
        </nav>

        {/* Sidebar Footer User Info */}
        <div style={{
        marginTop: 'auto',
        borderTop: '1px solid rgba(255, 255, 255, 0.05)',
        paddingTop: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
          <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
            <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            background: '#1e293b',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '12px',
            fontWeight: 'bold',
            color: 'var(--color-cyan)'
          }}>
              AD
            </div>
            <div style={{
            overflow: 'hidden'
          }}>
              <div style={{
              fontSize: '12px',
              fontWeight: 'bold',
              color: '#fff',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>System Admin</div>
              <div style={{
              fontSize: '10px',
              color: '#64748b',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>admin@sms-pool.io</div>
            </div>
          </div>
        </div>
      </aside>

      {/* 2. Main content area */}
      <main className="main-content">
        {/* Header Bar */}
        <header className="header-bar">
          <div>
            <span style={{
            fontSize: '11px',
            color: 'var(--color-cyan)',
            fontWeight: 'bold',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
              OPERATIONAL ENVIRONMENT
            </span>
            <h2 className="gradient-text-primary" style={{
            fontSize: '18px',
            fontWeight: 'bold',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
              SMS Pool Pool Control Terminal
              <span className="badge badge-success" style={{
              fontSize: '9px',
              padding: '1px 6px'
            }}>CLOUD LIVE</span>
            </h2>
          </div>

          {/* Quick status controls */}
          <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '20px'
        }}>
            <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            fontSize: '12px',
            color: '#cbd5e1'
          }}>
              <span className="animate-pulse-dot" style={{
              display: 'inline-block',
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              backgroundColor: '#10b981'
            }}></span>
              <span>SIM Pool Heartbeats: <b>15s Period</b></span>
            </div>
          </div>
        </header>

        {/* Content Pane */}
        <div className="content-pane">
          {/* Tab content rendering */}
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'campaigns' && <CampaignManager />}
          {activeTab === 'templates' && <TemplateManager />}
          {activeTab === 'contacts' && <ContactManager />}
          {activeTab === 'devices' && <DeviceSimulator />}
        </div>
      </main>
    </div>;
};

// Root wrapper supplying SystemProvider context
function App() {
  return <SystemProvider>
      <AppContent />
    </SystemProvider>;
}
export default App;
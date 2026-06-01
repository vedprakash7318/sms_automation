import React from 'react';
import { useSystem } from '../context/SystemContext';
import { Smartphone, Database, RefreshCw, Cpu, Layers } from 'lucide-react';
export const SystemFlowVisualizer = () => {
  const {
    devices,
    campaigns,
    messages
  } = useSystem();

  // Calculate states for animation triggers
  const isCampaignRunning = campaigns.some(c => c.status === 'running');
  const onlineDevicesCount = devices.filter(d => d.status === 'online').length;
  const pendingMessagesCount = messages.filter(m => m.status === 'pending' || m.status === 'assigned').length;
  return <div className="glass-panel" style={{
    padding: '24px'
  }}>
      <h3 style={{
      fontSize: '15px',
      fontWeight: 'bold',
      color: '#94a3b8',
      marginBottom: '18px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    }}>
        <Cpu size={16} className="text-cyan-400" style={{
        color: 'var(--color-cyan)'
      }} />
        LIVE CLOUD NETWORK SYSTEM ARCHITECTURE
      </h3>

      <div className="visualizer-container" style={{
      background: 'rgba(5, 8, 22, 0.6)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.02)'
    }}>
        {/* Node 1: Admin Web Portal */}
        <div className={`visualizer-node ${isCampaignRunning ? 'active' : ''}`} style={{
        '--node-color': 'var(--color-purple)'
      }}>
          <div className="node-circle">
            <Layers size={22} />
          </div>
          <span style={{
          fontSize: '11px',
          fontWeight: 'bold',
          marginTop: '6px'
        }}>Admin Web Portal</span>
          <span style={{
          fontSize: '9px',
          color: '#64748b'
        }}>Operations Control</span>
        </div>

        {/* Link 1 */}
        <div className="visualizer-line">
          {isCampaignRunning && <div className="visualizer-line-flow" style={{
          animationDuration: '1.2s',
          background: 'linear-gradient(90deg, transparent, var(--color-purple), transparent)'
        }}></div>}
        </div>

        {/* Node 2: API Gateway */}
        <div className={`visualizer-node ${isCampaignRunning ? 'active' : ''}`} style={{
        '--node-color': 'var(--color-cyan)'
      }}>
          <div className="node-circle">
            <RefreshCw size={22} className={isCampaignRunning ? 'animate-spin' : ''} style={{
            animationDuration: '4s'
          }} />
          </div>
          <span style={{
          fontSize: '11px',
          fontWeight: 'bold',
          marginTop: '6px'
        }}>NodeJS API Engine</span>
          <span style={{
          fontSize: '9px',
          color: '#64748b'
        }}>REST API Server</span>
        </div>

        {/* Link 2 */}
        <div className="visualizer-line">
          {(isCampaignRunning || pendingMessagesCount > 0) && <div className="visualizer-line-flow" style={{
          animationDuration: '1.5s'
        }}></div>}
        </div>

        {/* Node 3: Database & Queue */}
        <div className={`visualizer-node ${pendingMessagesCount > 0 ? 'active' : ''}`} style={{
        '--node-color': 'var(--color-amber)'
      }}>
          <div className="node-circle">
            <Database size={22} />
          </div>
          <span style={{
          fontSize: '11px',
          fontWeight: 'bold',
          marginTop: '6px'
        }}>MongoDB & Queue</span>
          <span style={{
          fontSize: '9px',
          color: '#64748b'
        }}>{pendingMessagesCount} Queued SMS</span>
        </div>

        {/* Link 3 */}
        <div className="visualizer-line">
          {isCampaignRunning && onlineDevicesCount > 0 && <div className="visualizer-line-flow" style={{
          animationDuration: '1.8s',
          background: 'linear-gradient(90deg, transparent, var(--color-emerald), transparent)'
        }}></div>}
        </div>

        {/* Node 4: Devices Pool */}
        <div className={`visualizer-node ${onlineDevicesCount > 0 ? 'active' : ''}`} style={{
        '--node-color': 'var(--color-emerald)'
      }}>
          <div className="node-circle">
            <Smartphone size={22} className={isCampaignRunning ? 'animate-heartbeat' : ''} />
          </div>
          <span style={{
          fontSize: '11px',
          fontWeight: 'bold',
          marginTop: '6px'
        }}>Android Devices</span>
          <span style={{
          fontSize: '9px',
          color: '#64748b'
        }}>{onlineDevicesCount} Devices Online</span>
        </div>
      </div>

      <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      gap: '20px',
      marginTop: '16px',
      flexWrap: 'wrap'
    }}>
        <div className="glass-panel" style={{
        flex: 1,
        padding: '12px',
        background: 'rgba(168, 85, 247, 0.03)',
        border: '1px solid rgba(168, 85, 247, 0.1)'
      }}>
          <div style={{
          fontSize: '10px',
          color: 'var(--color-purple)',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>REST API Transport</div>
          <p style={{
          fontSize: '11px',
          color: '#94a3b8',
          marginTop: '4px'
        }}>
            Admin Portal connects with the API Server via high-speed JSON APIs.
          </p>
        </div>
        <div className="glass-panel" style={{
        flex: 1,
        padding: '12px',
        background: 'rgba(6, 182, 212, 0.03)',
        border: '1px solid rgba(6, 182, 212, 0.1)'
      }}>
          <div style={{
          fontSize: '10px',
          color: 'var(--color-cyan)',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>Automated Device Scheduler</div>
          <p style={{
          fontSize: '11px',
          color: '#94a3b8',
          marginTop: '4px'
        }}>
            Periodic task monitors scheduled campaigns, distributes jobs, and maintains constant Android heartbeats.
          </p>
        </div>
        <div className="glass-panel" style={{
        flex: 1,
        padding: '12px',
        background: 'rgba(16, 185, 129, 0.03)',
        border: '1px solid rgba(16, 185, 129, 0.1)'
      }}>
          <div style={{
          fontSize: '10px',
          color: 'var(--color-emerald)',
          fontWeight: 'bold',
          textTransform: 'uppercase'
        }}>Quota Balancing Engine</div>
          <p style={{
          fontSize: '11px',
          color: '#94a3b8',
          marginTop: '4px'
        }}>
            Assignment engine dynamically prioritizes devices with the highest available daily quota, preventing SIM overload.
          </p>
        </div>
      </div>
    </div>;
};
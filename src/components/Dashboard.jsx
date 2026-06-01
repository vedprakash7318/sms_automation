import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Smartphone, Send, AlertTriangle, Clock, Server } from 'lucide-react';
export const Dashboard = () => {
  const {
    devices,
    campaigns,
    messages
  } = useSystem();

  // Quick filters for queue table
  const [queueFilter, setQueueFilter] = useState('ALL');

  // Calculations for analytics counters
  const totalDevices = devices.length;
  const activeDevices = devices.filter(d => d.status === 'online').length;

  // Today's total sent across devices
  const smsSentToday = devices.reduce((sum, d) => sum + d.usedToday, 0);

  // Queue stats
  const pendingSms = messages.filter(m => m.status === 'pending' || m.status === 'assigned').length;
  const failedSms = messages.filter(m => m.status === 'failed').length;

  // Recent 10 messages for live dashboard queue table
  const filteredMessages = messages.filter(m => queueFilter === 'ALL' || m.status === queueFilter).slice(0, 10);
  const runningCampaigns = campaigns.filter(c => c.status === 'running').length;
  return <div className="flex flex-col gap-6 animate-fade-in" style={{
    display: 'flex',
    flexDirection: 'column',
    gap: '24px'
  }}>
      
      {/* 1. Analytics Cards Row */}
      <div className="stats-grid">
        {/* Card 1: Total Devices */}
        <div className="glass-panel stat-card" style={{
        '--card-glow': 'var(--color-cyan)'
      }}>
          <div className="flex justify-between items-start" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
            <div>
              <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '600',
              textTransform: 'uppercase'
            }}>PAIRED DEVICES</span>
              <h2 style={{
              fontSize: '28px',
              marginTop: '6px',
              fontWeight: 'bold'
            }}>{activeDevices} <span style={{
                fontSize: '16px',
                color: '#64748b',
                fontWeight: 'normal'
              }}>/ {totalDevices} Online</span></h2>
            </div>
            <div className="icon-wrapper">
              <Smartphone size={20} className={activeDevices > 0 ? 'animate-heartbeat' : ''} />
            </div>
          </div>
          <span style={{
          fontSize: '11px',
          color: '#10b981',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
            <span className="animate-pulse-dot" style={{
            display: 'inline-block',
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            backgroundColor: '#10b981'
          }}></span>
            SIM Cloud Pool Connected
          </span>
        </div>

        {/* Card 2: SMS Sent Today */}
        <div className="glass-panel stat-card" style={{
        '--card-glow': 'var(--color-purple)'
      }}>
          <div className="flex justify-between items-start" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
            <div>
              <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '600',
              textTransform: 'uppercase'
            }}>SENT TODAY</span>
              <h2 style={{
              fontSize: '28px',
              marginTop: '6px',
              fontWeight: 'bold'
            }}>{smsSentToday}</h2>
            </div>
            <div className="icon-wrapper">
              <Send size={20} />
            </div>
          </div>
          <span style={{
          fontSize: '11px',
          color: '#a855f7'
        }}>
            Distributed Quota Balancing Active
          </span>
        </div>

        {/* Card 3: Pending SMS */}
        <div className="glass-panel stat-card" style={{
        '--card-glow': 'var(--color-amber)'
      }}>
          <div className="flex justify-between items-start" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
            <div>
              <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '600',
              textTransform: 'uppercase'
            }}>PENDING QUEUE</span>
              <h2 style={{
              fontSize: '28px',
              marginTop: '6px',
              fontWeight: 'bold'
            }}>{pendingSms}</h2>
            </div>
            <div className="icon-wrapper">
              <Clock size={20} className={pendingSms > 0 ? 'animate-spin' : ''} style={{
              animationDuration: '6s'
            }} />
            </div>
          </div>
          <span style={{
          fontSize: '11px',
          color: '#fbbf24'
        }}>
            {runningCampaigns} Campaign(s) Transmitting
          </span>
        </div>

        {/* Card 4: Failed SMS */}
        <div className="glass-panel stat-card" style={{
        '--card-glow': 'var(--color-rose)'
      }}>
          <div className="flex justify-between items-start" style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
            <div>
              <span style={{
              fontSize: '12px',
              color: '#94a3b8',
              fontWeight: '600',
              textTransform: 'uppercase'
            }}>FAILED SENT</span>
              <h2 style={{
              fontSize: '28px',
              marginTop: '6px',
              fontWeight: 'bold'
            }}>{failedSms}</h2>
            </div>
            <div className="icon-wrapper">
              <AlertTriangle size={20} />
            </div>
          </div>
          <span style={{
          fontSize: '11px',
          color: '#f43f5e'
        }}>
            Gateway Failures
          </span>
        </div>
      </div>

      {/* 2. Device Status directly on Dashboard */}
      <div className="glass-panel" style={{
      padding: '24px'
    }}>
        <h3 style={{
        fontSize: '16px',
        color: '#cbd5e1',
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
          <Server size={16} className="text-cyan-400" style={{
          color: 'var(--color-cyan)'
        }} />
          Active Device / SIM Status
        </h3>
        <div className="custom-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Device Slot Info</th>
                <th>SIM Card Number</th>
                <th>Daily Limit</th>
                <th>Sent Today</th>
                <th>Last Active</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {devices.length === 0 ? <tr>
                  <td colSpan={6} style={{
                textAlign: 'center',
                color: '#64748b',
                fontStyle: 'italic',
                padding: '16px'
              }}>
                    No companion devices paired. Open the Android app to connect automatically.
                  </td>
                </tr> : devices.map(dev => <tr key={dev._id}>
                    <td style={{
                fontWeight: 'bold'
              }}>
                      {dev.deviceName} <span style={{
                  fontSize: '11px',
                  color: '#64748b'
                }}>({dev.deviceId})</span>
                    </td>
                    <td style={{
                fontFamily: 'var(--font-mono)'
              }}>{dev.simNumber}</td>
                    <td>{dev.dailyLimit} SMS</td>
                    <td style={{
                fontWeight: 'bold',
                color: dev.usedToday > 0 ? 'var(--color-cyan)' : 'inherit'
              }}>
                      {dev.usedToday} SMS
                    </td>
                    <td style={{
                fontSize: '11px',
                color: '#94a3b8'
              }}>
                      {dev.lastSeen ? new Date(dev.lastSeen).toLocaleTimeString() : 'Never'}
                    </td>
                    <td>
                      <span className={`badge badge-${dev.status}`}>
                        {dev.status}
                      </span>
                    </td>
                  </tr>)}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. Live SMS Queue Monitor Table */}
      <div className="glass-panel" style={{
      padding: '24px'
    }}>
        <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
          <div>
            <h3 style={{
            fontSize: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}>
              <Clock size={16} className="text-cyan-400" style={{
              color: 'var(--color-cyan)'
            }} />
              Live SMS Dispatch Logs
            </h3>
            <p style={{
            fontSize: '12px',
            color: '#64748b',
            marginTop: '2px'
          }}>
              Real-time feed of SMS messages enqueued, assigned, and transmitted through the SIM network.
            </p>
          </div>

          <div style={{
          display: 'flex',
          gap: '6px'
        }}>
            {['ALL', 'pending', 'delivered', 'failed'].map(filter => <button key={filter} className={`btn btn-sm ${queueFilter === filter ? 'btn-primary' : 'btn-secondary'}`} style={{
            padding: '3px 8px',
            fontSize: '10px',
            height: '24px'
          }} onClick={() => setQueueFilter(filter)}>
                {filter.toUpperCase()}
              </button>)}
          </div>
        </div>

        <div className="custom-table-container">
          <table className="custom-table">
            <thead>
              <tr>
                <th>Recipient Number</th>
                <th>Message Content Preview</th>
                <th>Dispatched Device</th>
                <th>Status</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {filteredMessages.length === 0 ? <tr>
                  <td colSpan={5} style={{
                textAlign: 'center',
                color: '#64748b',
                fontStyle: 'italic',
                padding: '24px'
              }}>
                    No messages match this filter in the last 10 SMS transmissions.
                  </td>
                </tr> : filteredMessages.map(msg => <tr key={msg._id}>
                    <td style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '13px'
              }}>
                      {msg.mobile}
                    </td>
                    <td>
                      <div style={{
                  fontSize: '12px',
                  maxWidth: '350px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }} title={msg.message}>
                        {msg.message}
                      </div>
                      {msg.errorReason && <div style={{
                  fontSize: '9px',
                  color: 'var(--color-rose)',
                  marginTop: '2px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '3px'
                }}>
                          <AlertTriangle size={8} />
                          {msg.errorReason}
                        </div>}
                    </td>
                    <td>
                      {msg.deviceId ? <span style={{
                  fontSize: '12px',
                  fontWeight: '600',
                  color: 'var(--color-cyan)'
                }}>
                          {msg.deviceId}
                        </span> : <span style={{
                  fontSize: '11px',
                  color: '#64748b',
                  fontStyle: 'italic'
                }}>
                          Not Assigned
                        </span>}
                    </td>
                    <td>
                      <span className={`badge badge-${msg.status}`}>
                        {msg.status}
                      </span>
                    </td>
                    <td style={{
                fontSize: '11px',
                color: '#94a3b8'
              }}>
                      {new Date(msg.timestamp).toLocaleString([], {
                  dateStyle: 'short',
                  timeStyle: 'short'
                })}
                    </td>
                  </tr>)}
            </tbody>
          </table>
        </div>
      </div>

    </div>;
};
import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Smartphone, Save, AlertCircle } from 'lucide-react';
export const DeviceSimulator = () => {
  const {
    devices,
    updateDeviceSettings,
    toggleDeviceStatus
  } = useSystem();

  // Editable settings map: deviceId -> { dailyLimit, smsDelay, batchSize, batchPause }
  const [editSettings, setEditSettings] = useState({});

  const handleSettingsChange = (devId, field, val) => {
    setEditSettings(prev => ({
      ...prev,
      [devId]: {
        ...(prev[devId] || {}),
        [field]: Number(val)
      }
    }));
  };

  const handleSettingsSave = (device) => {
    const devId = device.deviceId;
    const settings = editSettings[devId] || {};
    
    const dailyLimit = settings.dailyLimit !== undefined ? settings.dailyLimit : device.dailyLimit;
    const smsDelay = settings.smsDelay !== undefined ? settings.smsDelay : (device.smsDelay !== undefined ? device.smsDelay : 5);
    const batchSize = settings.batchSize !== undefined ? settings.batchSize : (device.batchSize !== undefined ? device.batchSize : 20);
    const batchPause = settings.batchPause !== undefined ? settings.batchPause : (device.batchPause !== undefined ? device.batchPause : 10);
    
    updateDeviceSettings(devId, { dailyLimit, smsDelay, batchSize, batchPause });
    alert(`Anti-block settings for device ${devId} saved & synced successfully!`);
  };
  return <div className="glass-panel" style={{
    padding: '24px'
  }}>
      <div style={{
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px'
    }}>
        <div>
          <h2 style={{
          fontSize: '20px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
            <Smartphone className="text-cyan-400" style={{
            color: 'var(--color-cyan)'
          }} />
            Connected Android Devices
          </h2>
          <p style={{
          fontSize: '13px',
          color: '#94a3b8'
        }}>
            Manage physical Android devices paired via the lightweight companion application.
          </p>
        </div>
      </div>

      {devices.length === 0 ? <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      gap: '12px'
    }}>
          <AlertCircle size={32} style={{
        color: 'var(--color-text-muted)'
      }} />
          <p style={{
        color: '#cbd5e1',
        fontSize: '14px',
        textAlign: 'center'
      }}>
            No devices are currently registered.
          </p>
          <span style={{
        fontSize: '12px',
        color: '#64748b',
        textAlign: 'center',
        maxWidth: '400px'
      }}>
            Install and run the SMS Pool Companion app on your Android phone, enter your server details, and they will register automatically.
          </span>
        </div> : <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
      gap: '20px'
    }}>
          {devices.map(device => {
        const devSettings = editSettings[device.deviceId] || {};
        return <div key={device._id} className="glass-panel" style={{
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '14px',
          border: '1px solid rgba(6, 182, 212, 0.15)'
        }}>
                <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            paddingBottom: '10px'
          }}>
                  <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
                    <Smartphone size={18} style={{
                color: 'var(--color-cyan)'
              }} />
                    <span style={{
                fontWeight: 'bold',
                fontSize: '15px'
              }}>{device.deviceName}</span>
                  </div>
                  <span className={`badge badge-${device.status}`} style={{
              fontSize: '9px'
            }}>
                    {device.status}
                  </span>
                </div>

                <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            fontSize: '13px'
          }}>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>Device ID / Slot:</span>
                    <span style={{
                fontFamily: 'var(--font-mono)',
                fontWeight: '600'
              }}>{device.deviceId}</span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>SIM Number:</span>
                    <span>{device.simNumber}</span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>SIM Delay:</span>
                    <span style={{ fontWeight: '600', color: 'var(--color-cyan)' }}>{device.smsDelay !== undefined ? device.smsDelay : 5} seconds</span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>Batch Pause:</span>
                    <span style={{ fontWeight: '600', color: 'var(--color-cyan)' }}>{device.batchSize !== undefined ? device.batchSize : 20} SMS / {device.batchPause !== undefined ? device.batchPause : 10} min</span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>Battery level:</span>
                    <span style={{
                fontWeight: '600',
                color: device.battery > 20 ? '#10b981' : '#f43f5e'
              }}>
                      {device.battery}%
                    </span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>Last seen active:</span>
                    <span>{device.lastSeen ? new Date(device.lastSeen).toLocaleString() : 'Never'}</span>
                  </div>
                  <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderTop: '1px solid rgba(255,255,255,0.03)',
              paddingTop: '10px'
            }}>
                    <span style={{
                color: '#94a3b8'
              }}>Sent Today:</span>
                    <span style={{
                fontWeight: 'bold',
                color: 'var(--color-cyan)'
              }}>{device.usedToday} SMS</span>
                  </div>
                </div>

                <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            borderTop: '1px solid rgba(255, 255, 255, 0.05)',
            paddingTop: '12px',
            marginTop: 'auto'
          }}>
                  <span style={{ fontSize: '12px', fontWeight: 'bold', color: 'var(--color-cyan)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Configure Anti-Block Settings</span>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <label style={{ fontSize: '10px', color: '#94a3b8' }}>Daily SMS Limit</label>
                      <input type="number" min={1} value={devSettings.dailyLimit !== undefined ? devSettings.dailyLimit : device.dailyLimit} onChange={e => handleSettingsChange(device.deviceId, 'dailyLimit', e.target.value)} style={{ padding: '4px 8px', fontSize: '12px', height: '28px', width: '100%', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <label style={{ fontSize: '10px', color: '#94a3b8' }}>SMS Delay (sec)</label>
                      <input type="number" min={0} value={devSettings.smsDelay !== undefined ? devSettings.smsDelay : (device.smsDelay !== undefined ? device.smsDelay : 5)} onChange={e => handleSettingsChange(device.deviceId, 'smsDelay', e.target.value)} style={{ padding: '4px 8px', fontSize: '12px', height: '28px', width: '100%', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px', marginTop: '4px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <label style={{ fontSize: '10px', color: '#94a3b8' }}>Batch SMS Size</label>
                      <input type="number" min={0} value={devSettings.batchSize !== undefined ? devSettings.batchSize : (device.batchSize !== undefined ? device.batchSize : 20)} onChange={e => handleSettingsChange(device.deviceId, 'batchSize', e.target.value)} style={{ padding: '4px 8px', fontSize: '12px', height: '28px', width: '100%', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      <label style={{ fontSize: '10px', color: '#94a3b8' }}>Batch Pause (min)</label>
                      <input type="number" min={0} value={devSettings.batchPause !== undefined ? devSettings.batchPause : (device.batchPause !== undefined ? device.batchPause : 10)} onChange={e => handleSettingsChange(device.deviceId, 'batchPause', e.target.value)} style={{ padding: '4px 8px', fontSize: '12px', height: '28px', width: '100%', borderRadius: '4px', border: '1px solid rgba(255,255,255,0.1)', backgroundColor: 'rgba(0,0,0,0.2)', color: '#fff' }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                    <button className="btn btn-primary" onClick={() => handleSettingsSave(device)} style={{ height: '32px', padding: '0 12px', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontSize: '12px' }}>
                      <Save size={13} />
                      Save Settings
                    </button>
                    <button className={`btn ${device.status === 'disabled' ? 'btn-success' : 'btn-secondary'}`} onClick={() => toggleDeviceStatus(device.deviceId)} style={{ height: '32px', padding: '0 12px', fontSize: '11px', border: '1px solid rgba(255, 255, 255, 0.1)', minWidth: '95px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {device.status === 'disabled' ? 'Enable SIM' : 'Disable SIM'}
                    </button>
                  </div>
                </div>
              </div>;
      })}
        </div>}
    </div>;
};
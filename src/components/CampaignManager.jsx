import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Plus, Play, Pause, RefreshCw, Clock, Users, FileText } from 'lucide-react';
export const CampaignManager = () => {
  const {
    campaigns,
    templates,
    contacts,
    messages,
    devices,
    createCampaign,
    retryFailedCampaign,
    updateCampaignStatus
  } = useSystem();

  // Modal/Form toggle
  const [showForm, setShowForm] = useState(false);
  const [selectedCampaignReport, setSelectedCampaignReport] = useState(null);

  // Campaign Form State
  const [name, setName] = useState('');
  const [templateId, setTemplateId] = useState('');
  const [contactGroup, setContactGroup] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');

  // Extract unique contact groups
  const contactGroups = Array.from(new Set(contacts.map(c => c.group)));
  const handleCreate = e => {
    e.preventDefault();
    if (!name || !templateId || !contactGroup) return;

    // Use current time if no start time selected
    const finalStart = startTime ? startTime : new Date().toISOString().slice(0, 16);
    const finalEnd = endTime ? endTime : new Date(Date.now() + 3600000 * 2).toISOString().slice(0, 16); // +2 hours

    createCampaign({
      name,
      templateId,
      contactGroup,
      startTime: finalStart,
      endTime: finalEnd
    });

    // Reset Form
    setName('');
    setTemplateId('');
    setContactGroup('');
    setStartTime('');
    setEndTime('');
    setShowForm(false);
  };
  const getTemplateName = id => {
    const tpl = templates.find(t => t._id === id);
    return tpl ? tpl.name : 'Unknown Template';
  };

  // Get messages for selected campaign report
  const campaignMessages = selectedCampaignReport ? messages.filter(m => m.campaignId === selectedCampaignReport._id) : [];

  // Helper to get sender SIM number
  const getSenderSimNumber = deviceId => {
    if (!deviceId) return 'Not Assigned';
    const dev = devices.find(d => d.deviceId === deviceId);
    return dev ? dev.simNumber : deviceId;
  };
  return <div className="glass-panel animate-fade-in" style={{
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
            <Clock className="text-cyan-400" style={{
            color: 'var(--color-cyan)'
          }} />
            SMS Campaign Orchestrator
          </h2>
          <p style={{
          fontSize: '13px',
          color: '#94a3b8'
        }}>
            Schedule and launch personalized bulk SMS campaigns distributed across your active SIM pool.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          <Plus size={16} />
          {showForm ? 'Close Builder' : 'Create Campaign'}
        </button>
      </div>

      {/* Campaign Form Builder */}
      {showForm && <form onSubmit={handleCreate} className="glass-panel animate-slide-up" style={{
      padding: '20px',
      marginBottom: '24px',
      background: 'rgba(7, 11, 22, 0.9)',
      border: '1px solid rgba(168, 85, 247, 0.2)'
    }}>
          <h3 style={{
        fontSize: '14px',
        marginBottom: '16px',
        color: 'var(--color-purple)',
        fontWeight: 'bold'
      }}>
            LAUNCH NEW MULTI-SIM SMS CAMPAIGN
          </h3>
          <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '16px'
      }}>
            <div>
              <label>Campaign Name</label>
              <input type="text" required placeholder="Autumn Admissions Blast 2026" value={name} onChange={e => setName(e.target.value)} />
            </div>
            
            <div>
              <label>Select Template</label>
              <select required value={templateId} onChange={e => setTemplateId(e.target.value)}>
                <option value="">-- Choose Template --</option>
                {templates.map(t => <option key={t._id} value={t._id}>{t.name}</option>)}
              </select>
            </div>

            <div>
              <label>Select Contact Group</label>
              <select required value={contactGroup} onChange={e => setContactGroup(e.target.value)}>
                <option value="">-- Choose Group --</option>
                {contactGroups.map(g => <option key={g} value={g}>{g} ({contacts.filter(c => c.group === g).length} contacts)</option>)}
              </select>
            </div>

            <div>
              <label>Start Time (Leave blank for immediate)</label>
              <input type="datetime-local" value={startTime} onChange={e => setStartTime(e.target.value)} />
            </div>

            <div>
              <label>End Time Deadline</label>
              <input type="datetime-local" value={endTime} onChange={e => setEndTime(e.target.value)} />
            </div>
          </div>

          <div style={{
        marginTop: '20px',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px'
      }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Schedule & Enqueue</button>
          </div>
        </form>}

      {/* Campaigns Listing */}
      <div className="custom-table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Campaign Details</th>
              <th>Template & Audience</th>
              <th>Status</th>
              <th>Transmission Progress</th>
              <th>Scheduled Period</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {campaigns.length === 0 ? <tr>
                <td colSpan={6} style={{
              textAlign: 'center',
              color: '#64748b',
              fontStyle: 'italic',
              padding: '24px'
            }}>
                  No campaigns configured yet. Create a template and launch your first campaign above.
                </td>
              </tr> : campaigns.map(camp => {
            const total = camp.totalMessages;
            const sent = camp.sentMessages;
            const failed = camp.failedMessages;
            const progressPercent = total > 0 ? Math.round((sent + failed) / total * 100) : 0;
            const successPercent = total > 0 ? Math.round(sent / total * 100) : 0;
            return <tr key={camp._id}>
                    <td>
                      <div style={{
                  fontWeight: 'bold',
                  fontSize: '14px'
                }}>{camp.name}</div>
                      <span style={{
                  fontSize: '11px',
                  color: '#64748b'
                }}>ID: {camp._id}</span>
                    </td>
                    <td>
                      <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '12px'
                }}>
                        <FileText size={12} className="text-purple-400" />
                        <span>{getTemplateName(camp.templateId)}</span>
                      </div>
                      <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontSize: '11px',
                  color: '#94a3b8',
                  marginTop: '2px'
                }}>
                        <Users size={11} />
                        <span>Group: {camp.contactGroup} ({total} Contacts)</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${camp.status}`}>
                        {camp.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td>
                      <div style={{
                  width: '160px'
                }}>
                        <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '11px',
                    marginBottom: '4px'
                  }}>
                          <span style={{
                      color: '#10b981',
                      fontWeight: 'bold'
                    }}>{sent} Delivered</span>
                          {failed > 0 && <span style={{
                      color: '#f43f5e'
                    }}>{failed} Failed</span>}
                        </div>
                        {/* Progress Bar */}
                        <div style={{
                    height: '6px',
                    background: 'rgba(255,255,255,0.06)',
                    borderRadius: '3px',
                    overflow: 'hidden',
                    display: 'flex'
                  }}>
                          <div style={{
                      width: `${successPercent}%`,
                      background: 'var(--color-emerald)'
                    }} title="Delivered"></div>
                          <div style={{
                      width: `${failed / total * 100}%`,
                      background: 'var(--color-rose)'
                    }} title="Failed"></div>
                        </div>
                        <span style={{
                    fontSize: '10px',
                    color: '#64748b',
                    marginTop: '2px',
                    display: 'block'
                  }}>
                          {progressPercent}% Processing ({sent + failed}/{total})
                        </span>
                      </div>
                    </td>
                    <td style={{
                fontSize: '12px'
              }}>
                      <div>Start: {new Date(camp.startTime).toLocaleString([], {
                    dateStyle: 'short',
                    timeStyle: 'short'
                  })}</div>
                      <div style={{
                  color: '#64748b',
                  marginTop: '2px'
                }}>End: {new Date(camp.endTime).toLocaleString([], {
                    dateStyle: 'short',
                    timeStyle: 'short'
                  })}</div>
                    </td>
                    <td>
                      <div style={{
                  display: 'flex',
                  gap: '6px',
                  alignItems: 'center'
                }}>
                        <button className="btn btn-secondary btn-sm" style={{
                    padding: '4px 8px',
                    fontSize: '11px',
                    border: '1px solid rgba(6, 182, 212, 0.2)'
                  }} onClick={() => setSelectedCampaignReport(camp)}>
                          Report
                        </button>
                        
                        {camp.status === 'running' && <button className="btn btn-secondary btn-sm" style={{
                    padding: '4px 8px',
                    fontSize: '11px'
                  }} onClick={() => updateCampaignStatus(camp._id, 'paused')}>
                            <Pause size={12} />
                            Pause
                          </button>}
                        {camp.status === 'paused' && <button className="btn btn-success btn-sm" style={{
                    padding: '4px 8px',
                    fontSize: '11px'
                  }} onClick={() => updateCampaignStatus(camp._id, 'running')}>
                            <Play size={12} />
                            Resume
                          </button>}
                        {(camp.status === 'completed' || camp.status === 'failed') && failed > 0 && <button className="btn btn-primary btn-sm" style={{
                    padding: '4px 8px',
                    fontSize: '11px',
                    gap: '4px'
                  }} onClick={() => retryFailedCampaign(camp._id)} title="Retry failed message items">
                            <RefreshCw size={11} />
                            <span>Retry Failed</span>
                          </button>}
                      </div>
                    </td>
                  </tr>;
          })}
          </tbody>
        </table>
      </div>

      {/* Campaign Details Report Modal */}
      {selectedCampaignReport && <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      backgroundColor: 'rgba(5, 8, 19, 0.85)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px'
    }}>
          <div className="glass-panel animate-slide-up" style={{
        width: '800px',
        maxWidth: '100%',
        maxHeight: '90vh',
        display: 'flex',
        flexDirection: 'column',
        background: 'rgba(13, 21, 39, 0.95)',
        border: '1px solid rgba(6, 182, 212, 0.25)',
        boxShadow: '0 20px 40px rgba(0,0,0,0.8), var(--shadow-neon)',
        padding: '24px',
        overflow: 'hidden'
      }}>
            {/* Header */}
            <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
          paddingBottom: '14px'
        }}>
              <div>
                <h3 style={{
              fontSize: '18px',
              color: 'var(--color-cyan)',
              fontWeight: 'bold'
            }}>
                  Campaign Report: {selectedCampaignReport.name}
                </h3>
                <span style={{
              fontSize: '11px',
              color: '#64748b'
            }}>ID: {selectedCampaignReport._id}</span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelectedCampaignReport(null)} style={{
            padding: '4px 10px'
          }}>
                Close Report
              </button>
            </div>

            {/* Campaign Summary Stats */}
            <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '14px',
          marginBottom: '20px'
        }}>
              <div className="glass-panel" style={{
            padding: '12px',
            background: 'rgba(255,255,255,0.02)',
            textAlign: 'center'
          }}>
                <div style={{
              fontSize: '10px',
              color: '#94a3b8',
              textTransform: 'uppercase'
            }}>Total Audience</div>
                <div style={{
              fontSize: '20px',
              fontWeight: 'bold',
              marginTop: '4px'
            }}>{selectedCampaignReport.totalMessages}</div>
              </div>
              <div className="glass-panel" style={{
            padding: '12px',
            background: 'rgba(16, 185, 129, 0.05)',
            textAlign: 'center',
            border: '1px solid rgba(16,185,129,0.1)'
          }}>
                <div style={{
              fontSize: '10px',
              color: '#34d399',
              textTransform: 'uppercase'
            }}>Sent Successfully</div>
                <div style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#34d399',
              marginTop: '4px'
            }}>{selectedCampaignReport.sentMessages}</div>
              </div>
              <div className="glass-panel" style={{
            padding: '12px',
            background: 'rgba(244, 63, 94, 0.05)',
            textAlign: 'center',
            border: '1px solid rgba(244,63,94,0.1)'
          }}>
                <div style={{
              fontSize: '10px',
              color: '#f87171',
              textTransform: 'uppercase'
            }}>Failed / Bounced</div>
                <div style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#f87171',
              marginTop: '4px'
            }}>{selectedCampaignReport.failedMessages}</div>
              </div>
              <div className="glass-panel" style={{
            padding: '12px',
            background: 'rgba(245, 158, 11, 0.05)',
            textAlign: 'center',
            border: '1px solid rgba(245,158,11,0.1)'
          }}>
                <div style={{
              fontSize: '10px',
              color: '#fbbf24',
              textTransform: 'uppercase'
            }}>Remaining</div>
                <div style={{
              fontSize: '20px',
              fontWeight: 'bold',
              color: '#fbbf24',
              marginTop: '4px'
            }}>
                  {selectedCampaignReport.totalMessages - (selectedCampaignReport.sentMessages + selectedCampaignReport.failedMessages)}
                </div>
              </div>
            </div>

            {/* Detailed Table */}
            <h4 style={{
          fontSize: '13px',
          color: '#cbd5e1',
          marginBottom: '10px',
          fontWeight: 'bold'
        }}>
              RECIPIENT DELIVERY & ROUTING LOG
            </h4>
            <div className="custom-table-container" style={{
          flex: 1,
          overflowY: 'auto',
          marginBottom: '14px'
        }}>
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>Recipient Number</th>
                    <th>Sent From Number</th>
                    <th>Message Content Preview</th>
                    <th>Status</th>
                    <th>Timestamp</th>
                  </tr>
                </thead>
                <tbody>
                  {campaignMessages.length === 0 ? <tr>
                      <td colSpan={5} style={{
                  textAlign: 'center',
                  color: '#64748b',
                  fontStyle: 'italic',
                  padding: '16px'
                }}>
                        No dispatch logs generated for this campaign yet.
                      </td>
                    </tr> : campaignMessages.map(msg => <tr key={msg._id}>
                        <td style={{
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 'bold'
                }}>{msg.mobile}</td>
                        <td style={{
                  fontFamily: 'var(--font-mono)',
                  color: 'var(--color-cyan)'
                }}>
                          {getSenderSimNumber(msg.deviceId)}
                        </td>
                        <td style={{
                  maxWidth: '250px',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }} title={msg.message}>
                          {msg.message}
                          {msg.errorReason && <div style={{
                    fontSize: '9px',
                    color: 'var(--color-rose)',
                    marginTop: '2px'
                  }}>
                              ⚠️ {msg.errorReason}
                            </div>}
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
        </div>}
    </div>;
};
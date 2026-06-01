import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Terminal, Trash2, Search } from 'lucide-react';
export const ApiConsole = () => {
  const {
    apiLogs,
    clearApiLogs
  } = useSystem();
  const [searchTerm, setSearchTerm] = useState('');
  const [methodFilter, setMethodFilter] = useState('ALL');
  const filteredLogs = apiLogs.filter(log => {
    const matchesSearch = log.endpoint.toLowerCase().includes(searchTerm.toLowerCase()) || log.requestBody && log.requestBody.toLowerCase().includes(searchTerm.toLowerCase()) || log.responseBody && log.responseBody.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMethod = methodFilter === 'ALL' || log.method === methodFilter;
    return matchesSearch && matchesMethod;
  });
  return <div className="terminal-panel flex flex-col h-full glass-panel" style={{
    minHeight: '380px'
  }}>
      <div className="terminal-header flex items-center justify-between" style={{
      padding: '10px 16px',
      background: '#090e1d',
      borderBottom: '1px solid rgba(255, 255, 255, 0.05)'
    }}>
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5 mr-2">
            <span className="terminal-dot" style={{
            backgroundColor: '#ef4444'
          }}></span>
            <span className="terminal-dot" style={{
            backgroundColor: '#eab308'
          }}></span>
            <span className="terminal-dot" style={{
            backgroundColor: '#22c55e'
          }}></span>
          </div>
          <Terminal size={14} className="text-cyan-400" style={{
          color: 'var(--color-cyan)'
        }} />
          <span style={{
          fontSize: '12px',
          fontWeight: 'bold',
          letterSpacing: '0.05em',
          color: '#94a3b8',
          fontFamily: 'var(--font-mono)'
        }}>
            BACKEND API GATEWAY & SECURE LOGS
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button className="btn btn-secondary btn-sm" onClick={clearApiLogs} style={{
          padding: '4px 8px',
          fontSize: '11px',
          gap: '4px'
        }} title="Clear Gateway Logs">
            <Trash2 size={11} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {/* Filter and Search bar */}
      <div style={{
      display: 'flex',
      gap: '10px',
      padding: '10px',
      background: '#070c18',
      borderBottom: '1px solid rgba(255, 255, 255, 0.04)'
    }}>
        <div style={{
        position: 'relative',
        flex: 1,
        display: 'flex',
        alignItems: 'center'
      }}>
          <Search size={12} style={{
          position: 'absolute',
          left: '10px',
          color: '#64748b'
        }} />
          <input type="text" placeholder="Search API endpoints or request/response payloads..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{
          padding: '6px 10px 6px 28px',
          fontSize: '11px',
          borderRadius: '6px',
          background: '#040711',
          border: '1px solid rgba(255,255,255,0.05)'
        }} />
        </div>
        <select value={methodFilter} onChange={e => setMethodFilter(e.target.value)} style={{
        width: '100px',
        padding: '6px 8px',
        fontSize: '11px',
        borderRadius: '6px',
        background: '#040711',
        border: '1px solid rgba(255,255,255,0.05)'
      }}>
          <option value="ALL">ALL METHODS</option>
          <option value="POST">POST</option>
          <option value="GET">GET</option>
          <option value="DELETE">DELETE</option>
        </select>
      </div>

      <div className="terminal-body" style={{
      flex: 1,
      overflowY: 'auto',
      background: '#040711',
      padding: '12px'
    }}>
        {filteredLogs.length === 0 ? <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100%',
        color: '#64748b',
        fontSize: '11px',
        fontStyle: 'italic',
        fontFamily: 'var(--font-mono)'
      }}>
            &gt; Waiting for API requests... Connect/Heartbeat devices or run campaigns.
          </div> : filteredLogs.map(log => <div key={log.id} style={{
        borderBottom: '1px solid rgba(255,255,255,0.02)',
        paddingBottom: '8px',
        marginBottom: '8px'
      }}>
              <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'between',
          flexWrap: 'wrap',
          gap: '8px'
        }}>
                <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}>
                  <span style={{
              color: '#475569',
              fontSize: '10px'
            }}>[{log.timestamp}]</span>
                  <span className={`badge ${log.method === 'POST' ? 'badge-busy' : log.method === 'GET' ? 'badge-active' : 'badge-offline'}`} style={{
              padding: '2px 5px',
              fontSize: '9px'
            }}>
                    {log.method}
                  </span>
                  <span style={{
              color: '#38bdf8',
              fontWeight: 'bold',
              fontSize: '11px'
            }}>{log.endpoint}</span>
                </div>
                <span className={`badge ${log.status === 200 ? 'badge-success' : 'badge-error'}`} style={{
            padding: '1px 4px',
            fontSize: '8px',
            marginLeft: 'auto'
          }}>
                  HTTP {log.status}
                </span>
              </div>

              {log.requestBody && <div style={{
          paddingLeft: '14px',
          marginTop: '4px',
          fontSize: '10px',
          color: '#94a3b8',
          borderLeft: '1px solid rgba(168, 85, 247, 0.2)'
        }}>
                  <span style={{
            color: '#c084fc',
            opacity: 0.8
          }}>req: </span>
                  <code>{log.requestBody}</code>
                </div>}

              {log.responseBody && <div style={{
          paddingLeft: '14px',
          marginTop: '2px',
          fontSize: '10px',
          color: '#10b981',
          borderLeft: '1px solid rgba(6, 182, 212, 0.2)'
        }}>
                  <span style={{
            color: '#22d3ee',
            opacity: 0.8
          }}>res: </span>
                  <code>{log.responseBody}</code>
                </div>}
            </div>)}
      </div>
    </div>;
};
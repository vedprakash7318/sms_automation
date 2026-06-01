import React, { useState, useRef } from 'react';
import { useSystem } from '../context/SystemContext';
import { Plus, Trash2, FileText, Sparkles, MessageSquare } from 'lucide-react';
export const TemplateManager = () => {
  const {
    templates,
    createTemplate,
    updateTemplate,
    deleteTemplate
  } = useSystem();

  // Builder form toggle
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState('');
  const [content, setContent] = useState('');
  const textareaRef = useRef(null);

  // Mock recipient for live preview
  const mockRecipient = {
    name: 'Alexander Wright',
    mobile: '+1 (555) 123-4567',
    city: 'San Francisco',
    custom: 'REF-8842'
  };
  const handleCreate = e => {
    e.preventDefault();
    if (!name || !content) return;
    if (editId) {
      updateTemplate(editId, name, content);
    } else {
      createTemplate(name, content);
    }
    setName('');
    setContent('');
    setEditId(null);
    setShowForm(false);
  };
  const handleCloseForm = () => {
    setName('');
    setContent('');
    setEditId(null);
    setShowForm(false);
  };
  const insertVariable = variable => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const textBefore = content.substring(0, startPos);
    const textAfter = content.substring(endPos, content.length);
    const newContent = textBefore + variable + textAfter;
    setContent(newContent);

    // Refocus and place cursor after variable
    setTimeout(() => {
      textarea.focus();
      textarea.selectionStart = textarea.selectionEnd = startPos + variable.length;
    }, 50);
  };

  // Interpolate content for visual preview
  const getPreviewText = () => {
    if (!content) return 'Type template content to see a live SMS preview...';
    return content.replace(/{name}/g, mockRecipient.name).replace(/{mobile}/g, mockRecipient.mobile).replace(/{city}/g, mockRecipient.city).replace(/{custom}/g, mockRecipient.custom);
  };
  const charCount = content.length;
  const smsCount = Math.ceil(charCount / 160) || 0;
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
            <FileText className="text-cyan-400" style={{
            color: 'var(--color-cyan)'
          }} />
            Dynamic SMS Template Builder
          </h2>
          <p style={{
          fontSize: '13px',
          color: '#94a3b8'
        }}>
            Design high-converting SMS templates with secure personalized variables.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => {
        if (showForm) {
          handleCloseForm();
        } else {
          setShowForm(true);
        }
      }}>
          <Plus size={16} />
          {showForm ? 'Close Builder' : 'Create Template'}
        </button>
      </div>

      {showForm && <div className="glass-panel animate-slide-up" style={{
      padding: '20px',
      marginBottom: '24px',
      background: 'rgba(7, 11, 22, 0.9)',
      border: '1px solid rgba(6, 182, 212, 0.2)'
    }}>
          <form onSubmit={handleCreate}>
            <h3 style={{
          fontSize: '14px',
          marginBottom: '16px',
          color: 'var(--color-cyan)',
          fontWeight: 'bold'
        }}>
              {editId ? 'EDIT DYNAMIC TEMPLATE' : 'DESIGN NEW PERSONALIZED TEMPLATE'}
            </h3>

            <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '20px',
          alignItems: 'start'
        }}>
              {/* Form Input fields */}
              <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
                <div>
                  <label>Template Name</label>
                  <input type="text" required placeholder="Autumn Admissions Campaign / Support Ping" value={name} onChange={e => setName(e.target.value)} />
                </div>

                <div>
                  <label style={{
                display: 'flex',
                justifyContent: 'space-between'
              }}>
                    <span>Message Body</span>
                    <span style={{
                  fontSize: '11px',
                  color: charCount > 160 ? 'var(--color-amber)' : '#94a3b8'
                }}>
                      {charCount} chars | {smsCount} SMS Part(s)
                    </span>
                  </label>
                  <textarea ref={textareaRef} required rows={5} placeholder="Write your SMS content here..." value={content} onChange={e => setContent(e.target.value)} style={{
                resize: 'vertical'
              }} />
                </div>

                {/* Variable tags drawer */}
                <div>
                  <label style={{
                fontSize: '12px',
                marginBottom: '8px'
              }}>
                    <Sparkles size={11} className="text-purple-400" style={{
                  display: 'inline',
                  marginRight: '4px'
                }} />
                    Click to insert personalized variables:
                  </label>
                  <div style={{
                display: 'flex',
                gap: '8px',
                flexWrap: 'wrap'
              }}>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => insertVariable('{name}')} style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  textTransform: 'none'
                }}>
                      &#123;name&#125;
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => insertVariable('{mobile}')} style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  textTransform: 'none'
                }}>
                      &#123;mobile&#125;
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => insertVariable('{city}')} style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  textTransform: 'none'
                }}>
                      &#123;city&#125;
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={() => insertVariable('{custom}')} style={{
                  fontSize: '11px',
                  padding: '4px 10px',
                  textTransform: 'none'
                }}>
                      &#123;custom&#125;
                    </button>
                  </div>
                </div>
              </div>

              {/* Real-time preview smartphone view */}
              <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center'
          }}>
                <label style={{
              alignSelf: 'flex-start'
            }}>Live Smartphone SMS Preview</label>
                
                <div className="phone-mockup" style={{
              width: '220px',
              height: '240px',
              border: '6px solid #2d3855',
              borderRadius: '24px'
            }}>
                  <div className="phone-screen" style={{
                padding: '16px 8px 8px 8px'
              }}>
                    <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginBottom: '8px',
                  borderBottom: '1px solid rgba(255,255,255,0.05)',
                  paddingBottom: '4px'
                }}>
                      <span style={{
                    fontSize: '8px',
                    color: '#64748b'
                  }}>To: Alexander Wright</span>
                    </div>
                    <div className="phone-body" style={{
                  justifyContent: 'flex-end'
                }}>
                      <div className="sms-bubble incoming" style={{
                    fontSize: '10px',
                    maxWidth: '95%',
                    padding: '6px 8px'
                  }}>
                        {getPreviewText()}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div style={{
          marginTop: '20px',
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '10px',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          paddingTop: '16px'
        }}>
              <button type="button" className="btn btn-secondary" onClick={handleCloseForm}>Cancel</button>
              <button type="submit" className="btn btn-primary">{editId ? 'Update Template' : 'Save Template'}</button>
            </div>
          </form>
        </div>}

      {/* Grid of templates */}
      <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
      gap: '20px'
    }}>
        {templates.map(tpl => <div key={tpl._id} className="glass-panel" style={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        minHeight: '160px',
        position: 'relative'
      }}>
            <div>
              <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            marginBottom: '10px'
          }}>
                <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px'
            }}>
                  <MessageSquare size={16} className="text-cyan-400" style={{
                color: 'var(--color-cyan)'
              }} />
                  <h3 style={{
                fontSize: '15px',
                fontWeight: 'bold'
              }}>{tpl.name}</h3>
                </div>
                <div style={{
              display: 'flex',
              gap: '6px'
            }}>
                  <button className="btn btn-secondary btn-sm" onClick={() => {
                setName(tpl.name);
                setContent(tpl.content);
                setEditId(tpl._id);
                setShowForm(true);
              }} style={{
                padding: '4px 8px',
                fontSize: '11px',
                border: '1px solid rgba(6, 182, 212, 0.2)'
              }} title="Edit Template">
                    Edit
                  </button>
                  <button className="btn btn-secondary btn-sm" onClick={() => deleteTemplate(tpl._id)} style={{
                color: '#f43f5e',
                border: '1px solid rgba(244, 63, 94, 0.1)',
                background: 'rgba(244, 63, 94, 0.05)',
                padding: '4px'
              }} title="Delete Template">
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
              <p style={{
            fontSize: '12px',
            color: '#cbd5e1',
            lineHeight: '1.4',
            background: 'rgba(5, 8, 22, 0.4)',
            padding: '10px',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.02)'
          }}>
                {tpl.content}
              </p>
            </div>

            <div style={{
          display: 'flex',
          gap: '10px',
          marginTop: '12px',
          fontSize: '10px',
          color: '#64748b',
          borderTop: '1px solid rgba(255,255,255,0.03)',
          paddingTop: '10px'
        }}>
              <span>Length: {tpl.content.length} chars</span>
              <span>•</span>
              <span>Variables: {(tpl.content.match(/{[a-z]+}/g) || []).join(', ') || 'none'}</span>
            </div>
          </div>)}
      </div>
    </div>;
};
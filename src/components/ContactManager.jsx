import React, { useState } from 'react';
import { useSystem } from '../context/SystemContext';
import { Users, Upload, Search, FileSpreadsheet, Trash2 } from 'lucide-react';
import * as XLSX from 'xlsx';
export const ContactManager = () => {
  const {
    contacts,
    uploadContacts,
    deleteContactGroup
  } = useSystem();

  // States
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [importMode, setImportMode] = useState('excel');
  const [groupName, setGroupName] = useState('');
  const [csvContent, setCsvContent] = useState('');
  const [excelFile, setExcelFile] = useState(null);
  const [excelContacts, setExcelContacts] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('ALL');

  // Handle Excel / CSV File Parsing via SheetJS
  const handleExcelUpload = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setExcelFile(file);
    const reader = new FileReader();
    reader.onload = evt => {
      try {
        const bstr = evt.target?.result;
        const wb = XLSX.read(bstr, {
          type: 'binary'
        });
        const wsname = wb.SheetNames[0];
        const ws = wb.Sheets[wsname];
        const data = XLSX.utils.sheet_to_json(ws, {
          header: 1
        });
        if (data.length === 0) {
          alert('The uploaded sheet is empty.');
          return;
        }
        let nameCol = 0;
        let mobileCol = 1;
        let cityCol = 2;

        // Auto-detect columns based on header labels
        const headers = data[0].map(h => String(h || '').toLowerCase().trim());
        const nIdx = headers.findIndex(h => h.includes('name'));
        const mIdx = headers.findIndex(h => h.includes('mobile') || h.includes('phone') || h.includes('number'));
        const cIdx = headers.findIndex(h => h.includes('city') || h.includes('town') || h.includes('address'));
        if (nIdx !== -1) nameCol = nIdx;
        if (mIdx !== -1) mobileCol = mIdx;
        if (cIdx !== -1) cityCol = cIdx;
        const startRow = nIdx !== -1 || mIdx !== -1 ? 1 : 0;
        const parsed = [];
        for (let i = startRow; i < data.length; i++) {
          const row = data[i];
          if (!row || row.length === 0) continue;
          const name = row[nameCol] ? String(row[nameCol]).trim() : '';
          const mobile = row[mobileCol] ? String(row[mobileCol]).trim() : '';
          const city = row[cityCol] ? String(row[cityCol]).trim() : 'Unknown';
          if (name && mobile) {
            parsed.push({
              name,
              mobile,
              city
            });
          }
        }
        if (parsed.length > 0) {
          setExcelContacts(parsed);
          alert(`Successfully parsed ${parsed.length} contacts from "${file.name}"!`);
        } else {
          alert('No valid contacts found. Verify that your Excel sheet contains Name and Mobile columns.');
        }
      } catch (err) {
        alert('Error parsing Excel file. Please ensure it is a valid .xlsx, .xls or .csv file.');
      }
    };
    reader.readAsBinaryString(file);
  };
  const handleUploadSubmit = e => {
    e.preventDefault();
    if (!groupName) return;
    let parsedContacts = [];
    if (importMode === 'paste') {
      if (!csvContent) return;
      const lines = csvContent.split('\n');
      lines.forEach(line => {
        const parts = line.split(',');
        if (parts.length >= 2) {
          const name = parts[0].trim();
          const mobile = parts[1].trim();
          const city = parts[2] ? parts[2].trim() : 'Unknown';
          if (name && mobile && name.toLowerCase() !== 'name') {
            parsedContacts.push({
              name,
              mobile,
              city
            });
          }
        }
      });
    } else {
      parsedContacts = excelContacts;
    }
    if (parsedContacts.length > 0) {
      uploadContacts(groupName, parsedContacts);
      alert(`Successfully imported ${parsedContacts.length} contacts into group "${groupName}"!`);

      // Reset form states
      setGroupName('');
      setCsvContent('');
      setExcelFile(null);
      setExcelContacts([]);
      setShowUploadForm(false);
    } else {
      alert(importMode === 'paste' ? 'Could not parse any valid contacts. Please verify format: Name, Mobile, City' : 'Please choose and select a valid Excel file first.');
    }
  };
  const loadMockCsv = () => {
    setGroupName('VIP Clients');
    setCsvContent(`Name, Mobile, City
John Miller, 6307275065, Houston
Charlotte Davis, 9140967607, Austin
William Smith, 6394296293, New York
Emily Taylor, 9936104434, Chicago`);
  };

  const downloadSampleExcel = () => {
    const wsData = [
      ['Name', 'Mobile', 'City'],
      ['John Doe', '919336104434', 'Lucknow'],
      ['Jane Smith', '916307275065', 'Kanpur']
    ];
    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sample Contacts');
    XLSX.writeFile(wb, 'contacts_sample.xlsx');
  };

  // Filters & Searches
  const uniqueGroups = Array.from(new Set(contacts.map(c => c.group)));
  const filteredContacts = contacts.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.mobile.includes(searchTerm) || c.city.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === 'ALL' || c.group === selectedGroup;
    return matchesSearch && matchesGroup;
  });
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
            <Users className="text-cyan-400" style={{
            color: 'var(--color-cyan)'
          }} />
            Personalized Contact Directory
          </h2>
          <p style={{
          fontSize: '13px',
          color: '#94a3b8'
        }}>
            Manage distinct subscriber groups, segment lists, and import CSV or Excel databases.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowUploadForm(!showUploadForm)}>
          <Upload size={16} />
          {showUploadForm ? 'Close Importer' : 'Import Contacts'}
        </button>
      </div>

      {/* CSV / Excel File Upload */}
      {showUploadForm && <form onSubmit={handleUploadSubmit} className="glass-panel animate-slide-up" style={{
      padding: '20px',
      marginBottom: '24px',
      background: 'rgba(7, 11, 22, 0.9)',
      border: '1px solid rgba(6, 182, 212, 0.2)'
    }}>
          <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px'
      }}>
            <h3 style={{
          fontSize: '14px',
          color: 'var(--color-cyan)',
          fontWeight: 'bold'
        }}>
              EXCEL / CSV CONTACT BATCH IMPORT
            </h3>
            
            <div style={{
          display: 'flex',
          gap: '6px'
        }}>
              <button type="button" className={`btn btn-sm ${importMode === 'excel' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setImportMode('excel')} style={{
            fontSize: '11px',
            padding: '4px 8px'
          }}>
                Upload Excel File
              </button>
              <button type="button" className={`btn btn-sm ${importMode === 'paste' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setImportMode('paste')} style={{
            fontSize: '11px',
            padding: '4px 8px'
          }}>
                Paste CSV Text
              </button>
              {importMode === 'excel' && <button type="button" className="btn btn-secondary btn-sm" onClick={downloadSampleExcel} style={{
            fontSize: '11px',
            padding: '4px 8px'
          }}>
                  <FileSpreadsheet size={12} />
                  Download Sample Excel
                </button>}
              {importMode === 'paste' && <button type="button" className="btn btn-secondary btn-sm" onClick={loadMockCsv} style={{
            fontSize: '11px',
            padding: '4px 8px'
          }}>
                  <FileSpreadsheet size={12} />
                  Load Sample
                </button>}
            </div>
          </div>

          <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '20px'
      }}>
            <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '12px'
        }}>
              <div>
                <label>Contact List Group Name</label>
                <input type="text" required placeholder="e.g. VIP Clients / Summer Cohort" value={groupName} onChange={e => setGroupName(e.target.value)} />
              </div>
              <div style={{
            background: 'rgba(255,255,255,0.02)',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.04)',
            fontSize: '11px',
            color: '#94a3b8'
          }}>
                <div style={{
              fontWeight: 'bold',
              marginBottom: '4px',
              color: '#fff'
            }}>Expected Headers & Formatting:</div>
                <p>Ensure columns are named <strong>Name</strong> and <strong>Mobile</strong> (case-insensitive).</p>
                <p>Optional columns: <strong>City</strong>.</p>
                <p>Supports .xlsx, .xls, and .csv files.</p>
              </div>
            </div>

            <div>
              {importMode === 'excel' ? <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '8px'
          }}>
                  <label>Select Spreadsheet File (.xlsx, .xls, .csv)</label>
                  <div style={{
              border: '2px dashed rgba(6, 182, 212, 0.2)',
              padding: '30px 10px',
              borderRadius: '8px',
              textAlign: 'center',
              background: 'rgba(255,255,255,0.01)'
            }}>
                    <input type="file" accept=".xlsx, .xls, .csv" onChange={handleExcelUpload} style={{
                display: 'none'
              }} id="excel-file-input" />
                    <label htmlFor="excel-file-input" style={{
                cursor: 'pointer',
                color: 'var(--color-cyan)',
                fontWeight: '600',
                display: 'block'
              }}>
                      <Upload size={28} style={{
                  margin: '0 auto 8px auto',
                  display: 'block',
                  color: 'var(--color-cyan)'
                }} />
                      {excelFile ? excelFile.name : 'Click to Browse Excel / CSV File'}
                    </label>
                    {excelContacts.length > 0 && <span style={{
                fontSize: '11px',
                color: '#10b981',
                display: 'block',
                marginTop: '6px',
                fontWeight: 'bold'
              }}>
                        ✓ {excelContacts.length} contacts parsed successfully.
                      </span>}
                  </div>
                </div> : <div>
                  <label>Paste Comma-Separated CSV Content</label>
                  <textarea required={importMode === 'paste'} rows={5} placeholder="Name, Mobile, City&#10;Alice Green, 9140967607, Lucknow&#10;Bob Blue, 6394296293, Lucknow" value={csvContent} onChange={e => setCsvContent(e.target.value)} style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '12px'
            }} />
                </div>}
            </div>
          </div>

          <div style={{
        marginTop: '16px',
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '10px'
      }}>
            <button type="button" className="btn btn-secondary" onClick={() => setShowUploadForm(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Process Import</button>
          </div>
        </form>}

      {/* Filter and Search Bar */}
      <div style={{
      display: 'flex',
      gap: '14px',
      marginBottom: '20px',
      flexWrap: 'wrap'
    }}>
        <div style={{
        position: 'relative',
        flex: 1,
        minWidth: '200px',
        display: 'flex',
        alignItems: 'center'
      }}>
          <Search size={16} style={{
          position: 'absolute',
          left: '12px',
          color: '#64748b'
        }} />
          <input type="text" placeholder="Search by Name, City, or Mobile Number..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} style={{
          paddingLeft: '36px'
        }} />
        </div>

        <div style={{
        display: 'flex',
        gap: '8px',
        alignItems: 'center'
      }}>
          <span style={{
          fontSize: '13px',
          color: '#94a3b8',
          whiteSpace: 'nowrap'
        }}>Segment:</span>
          <select value={selectedGroup} onChange={e => setSelectedGroup(e.target.value)} style={{
          width: '180px'
        }}>
            <option value="ALL">All Categories</option>
            {uniqueGroups.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
          {selectedGroup !== 'ALL' && <button type="button" className="btn" onClick={() => {
          if (confirm(`Are you sure you want to delete all contacts in the group "${selectedGroup}"? This will delete ${contacts.filter(c => c.group === selectedGroup).length} contacts.`)) {
            deleteContactGroup(selectedGroup);
            setSelectedGroup('ALL');
          }
        }} style={{
          color: '#f43f5e',
          border: '1px solid rgba(244, 63, 94, 0.2)',
          background: 'rgba(244, 63, 94, 0.05)',
          fontSize: '11px',
          height: '38px',
          padding: '0 12px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
              <Trash2 size={13} />
              Delete Group
            </button>}
        </div>
      </div>

      {/* Directory Grid */}
      <div className="custom-table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Contact Name</th>
              <th>Mobile Connection</th>
              <th>City Tag</th>
              <th>Subscriber Group</th>
              <th>System Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredContacts.length === 0 ? <tr>
                <td colSpan={5} style={{
              textAlign: 'center',
              color: '#64748b',
              fontStyle: 'italic',
              padding: '24px'
            }}>
                  No contacts match your query. Import Excel/CSV data above to register lists.
                </td>
              </tr> : filteredContacts.map(contact => <tr key={contact._id}>
                  <td>
                    <div style={{
                fontWeight: 'bold'
              }}>{contact.name}</div>
                    <span style={{
                fontSize: '10px',
                color: '#64748b'
              }}>ID: {contact._id}</span>
                  </td>
                  <td style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '13px'
            }}>{contact.mobile}</td>
                  <td>{contact.city}</td>
                  <td>
                    <span className="badge badge-busy" style={{
                background: 'rgba(168, 85, 247, 0.1)',
                color: '#c084fc',
                border: '1px solid rgba(168, 85, 247, 0.3)'
              }}>
                      {contact.group}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-success">Active</span>
                  </td>
                </tr>)}
          </tbody>
        </table>
      </div>
    </div>;
};
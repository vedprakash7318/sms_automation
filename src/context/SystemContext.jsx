import React, { createContext, useContext, useState, useEffect, useRef } from 'react';

// Type definitions

const SystemContext = createContext(undefined);

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substring(2, 9);
export const SystemProvider = ({
  children
}) => {
  // Authentication State
  const [currentUser, setCurrentUser] = useState({
    _id: 'usr-admin',
    email: 'admin@sms-pool.io'
  });

  // 1. Preloaded Devices (Starts empty, populated by server/phone registration)
  const [devices, setDevices] = useState([]);

  // 2. Preloaded Templates
  const [templates, setTemplates] = useState([{
    _id: 'tpl-1',
    name: 'Admissions Open Offer',
    content: 'Hello {name}, admissions are open for the Autumn Semester at Tech University! Call us at {mobile} or visit tech.edu for details. Ref: {custom}'
  }, {
    _id: 'tpl-2',
    name: 'Flash Sale Reminder',
    content: 'Hey {name}! ⚡ Mega Sale starts tonight. Use code MASSIVE50 on your number {mobile} to get 50% off! Shop: shop.io. Good luck in {city}!'
  }]);

  // 3. Preloaded Contacts
  const [contacts, setContacts] = useState([]);

  // 4. Preloaded Campaigns
  const [campaigns, setCampaigns] = useState([]);

  // 5. Preloaded Messages (Queue)
  const [messages, setMessages] = useState([]);

  // Real-time API Logs State
  const [apiLogs, setApiLogs] = useState([]);

  // Android device logs showing on phone screens
  const [deviceScreenLogs, setDeviceScreenLogs] = useState({});
  const [isSimulating, setIsSimulating] = useState(false);
  const toggleSimulation = () => setIsSimulating(prev => !prev);
  const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  // References to keep state available in setInterval callbacks
  const devicesRef = useRef(devices);
  const campaignsRef = useRef(campaigns);
  const messagesRef = useRef(messages);
  useEffect(() => {
    devicesRef.current = devices;
  }, [devices]);
  useEffect(() => {
    campaignsRef.current = campaigns;
  }, [campaigns]);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // 1. Direct Polling Sync from Node.js Express server
  useEffect(() => {
    const fetchBackendStats = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/dashboard/stats`);
        if (res.ok) {
          const data = await res.json();
          setIsBackendConnected(true);
          if (data.devices) setDevices(data.devices);
          if (data.templates) setTemplates(data.templates);
          if (data.contacts) setContacts(data.contacts);
          if (data.campaigns) setCampaigns(data.campaigns);
          if (data.messages) setMessages(data.messages);
          if (data.apiLogs) setApiLogs(data.apiLogs);
        }
      } catch (err) {
        setIsBackendConnected(false); // Express server offline, React simulation takes over
      }
    };
    fetchBackendStats();
    const interval = setInterval(fetchBackendStats, 3000); // Poll every 3 seconds
    return () => clearInterval(interval);
  }, []);

  // Log API helper
  const logApi = (method, endpoint, reqBody, resBody, status = 200) => {
    const newLog = {
      id: generateId(),
      timestamp: new Date().toLocaleTimeString(),
      method,
      endpoint,
      requestBody: reqBody,
      responseBody: resBody,
      status
    };
    setApiLogs(prev => [newLog, ...prev].slice(0, 100)); // Cap logs at 100
  };

  // Add Message to screen simulation
  const addDeviceMessageLog = (deviceId, text, type) => {
    const nowStr = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
    setDeviceScreenLogs(prev => ({
      ...prev,
      [deviceId]: [...(prev[deviceId] || []), {
        id: generateId(),
        text,
        type,
        time: nowStr
      }].slice(-30) // Cap screens at 30 logs
    }));
  };

  // Login handler
  const login = async (email, password) => {
    logApi('POST', '/api/auth/login', JSON.stringify({
      email
    }), '...', 200);
    if (isBackendConnected) {
      try {
        const res = await fetch(`${API_BASE}/api/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        });
        if (res.ok) {
          const data = await res.json();
          setCurrentUser({
            _id: 'usr-admin',
            email: data.email
          });
          return true;
        }
      } catch (e) {}
    }

    // Local simulated fallback
    return new Promise(resolve => {
      setTimeout(() => {
        if (email === 'admin@sms-pool.io' && password === 'admin123') {
          setCurrentUser({
            _id: 'usr-admin',
            email
          });
          logApi('POST', '/api/auth/login', JSON.stringify({
            email
          }), JSON.stringify({
            success: true,
            user: {
              email
            }
          }), 200);
          resolve(true);
        } else {
          logApi('POST', '/api/auth/login', JSON.stringify({
            email
          }), JSON.stringify({
            success: false,
            error: 'Invalid credentials'
          }), 401);
          resolve(false);
        }
      }, 500);
    });
  };

  // Logout handler
  const logout = async () => {
    setCurrentUser(null);
    logApi('POST', '/api/auth/logout', undefined, JSON.stringify({
      success: true
    }), 200);
  };

  // Register Device (Section 4.2)
  const registerDevice = async newDev => {
    logApi('POST', '/api/device/register', JSON.stringify(newDev), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/device/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(newDev)
        });
        return;
      } catch (e) {}
    }
    const device = {
      ...newDev,
      _id: 'dev-' + generateId(),
      usedToday: 0,
      lastSeen: new Date().toISOString()
    };
    setDevices(prev => [...prev, device]);
    setDeviceScreenLogs(prev => ({
      ...prev,
      [device.deviceId]: [{
        id: generateId(),
        text: `Device paired: ${device.deviceName}`,
        type: 'incoming',
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      }, {
        id: generateId(),
        text: `Daily SMS Limit set to ${device.dailyLimit}`,
        type: 'incoming',
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit'
        })
      }]
    }));
  };

  // Update Device Settings
  const updateDeviceSettings = async (deviceId, settings) => {
    logApi('POST', '/api/device/status', JSON.stringify({
      deviceId,
      ...settings
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/device/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            deviceId,
            ...settings
          })
        });
      } catch (e) {}
    }
    setDevices(prev => prev.map(d => d.deviceId === deviceId ? {
      ...d,
      ...settings
    } : d));
    
    let logMsg = 'Device settings updated: ';
    if (settings.dailyLimit !== undefined) logMsg += `Limit=${settings.dailyLimit} `;
    if (settings.smsDelay !== undefined) logMsg += `Delay=${settings.smsDelay}s `;
    if (settings.batchSize !== undefined) logMsg += `Batch=${settings.batchSize} `;
    if (settings.batchPause !== undefined) logMsg += `Pause=${settings.batchPause}m `;
    addDeviceMessageLog(deviceId, logMsg.trim(), 'incoming');
  };

  // Update Limit (Wrapper for backward compatibility)
  const updateDeviceLimit = async (deviceId, limit) => {
    await updateDeviceSettings(deviceId, { dailyLimit: limit });
  };

  // Toggle Device Status (Online/Offline)
  const toggleDeviceStatus = async deviceId => {
    const dev = devices.find(d => d.deviceId === deviceId);
    if (!dev) return;
    const nextStatus = dev.status === 'online' ? 'offline' : 'online';
    logApi('POST', '/api/device/status', JSON.stringify({
      deviceId,
      status: nextStatus
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/device/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            deviceId,
            status: nextStatus
          })
        });
        return;
      } catch (e) {}
    }
    setDevices(prev => prev.map(d => {
      if (d.deviceId === deviceId) {
        return {
          ...d,
          status: nextStatus,
          lastSeen: nextStatus === 'online' ? new Date().toISOString() : d.lastSeen
        };
      }
      return d;
    }));
  };

  // Create Template (Section 4.3)
  const createTemplate = async (name, content) => {
    const newTpl = {
      _id: 'tpl-' + generateId(),
      name,
      content
    };
    logApi('POST', '/api/template/create', JSON.stringify(newTpl), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/template/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name,
            content
          })
        });
        return;
      } catch (e) {}
    }
    setTemplates(prev => [...prev, newTpl]);
  };

  // Update Template
  const updateTemplate = async (id, name, content) => {
    logApi('POST', '/api/template/update', JSON.stringify({
      id,
      name,
      content
    }), '...', 200);
    if (isBackendConnected) {
      try {
        const response = await fetch(`${API_BASE}/api/template/update`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            id,
            name,
            content
          })
        });
        const data = await response.json();
        setTemplates(prev => prev.map(t => t._id === id ? data : t));
        return;
      } catch (e) {}
    }
    setTemplates(prev => prev.map(t => t._id === id ? {
      ...t,
      name,
      content
    } : t));
  };

  // Delete Template
  const deleteTemplate = async id => {
    logApi('DELETE', `/api/template/delete/${id}`, undefined, '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/template/delete/${id}`, {
          method: 'DELETE'
        });
        return;
      } catch (e) {}
    }
    setTemplates(prev => prev.filter(t => t._id !== id));
  };

  // Delete Contact Group
  const deleteContactGroup = async group => {
    logApi('POST', '/api/contact/delete-group', JSON.stringify({
      group
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/contact/delete-group`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            group
          })
        });
        // re-fetch to sync
        const response = await fetch(`${API_BASE}/api/dashboard/stats`);
        const data = await response.json();
        setContacts(data.contacts || []);
        return;
      } catch (e) {}
    }
    setContacts(prev => prev.filter(c => c.group !== group));
  };

  // Upload Contacts (Section 4.4)
  const uploadContacts = async (groupName, contactList) => {
    logApi('POST', '/api/contact/upload', JSON.stringify({
      group: groupName,
      count: contactList.length
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/contact/upload`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            group: groupName,
            contacts: contactList
          })
        });
        return;
      } catch (e) {}
    }
    const formattedContacts = contactList.map(c => ({
      ...c,
      _id: 'c-' + generateId(),
      group: groupName
    }));
    setContacts(prev => [...prev, ...formattedContacts]);
  };

  // Create Campaign (Section 4.5)
  const createCampaign = async campData => {
    logApi('POST', '/api/campaign/create', JSON.stringify(campData), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/campaign/create`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(campData)
        });
        return;
      } catch (e) {}
    }
    const groupContactsCount = contacts.filter(c => c.group === campData.contactGroup).length;
    const isImmediate = new Date(campData.startTime) <= new Date();
    const newCamp = {
      ...campData,
      _id: 'camp-' + generateId(),
      status: isImmediate ? 'running' : 'scheduled',
      totalMessages: groupContactsCount,
      sentMessages: 0,
      failedMessages: 0,
      createdAt: new Date().toISOString()
    };
    setCampaigns(prev => [newCamp, ...prev]);
    if (isImmediate) {
      triggerCampaignMessages(newCamp);
    }
  };

  // Update Campaign Status
  const updateCampaignStatus = async (campaignId, status) => {
    logApi('POST', `/api/campaign/status`, JSON.stringify({
      campaignId,
      status
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/campaign/status`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            campaignId,
            status
          })
        });
        return;
      } catch (e) {}
    }
    setCampaigns(prev => prev.map(c => c._id === campaignId ? {
      ...c,
      status
    } : c));
  };

  // Generate and enqueue messages for running campaign (Section 4.6, 4.7)
  const triggerCampaignMessages = campaign => {
    const template = templates.find(t => t._id === campaign.templateId);
    if (!template) {
      updateCampaignStatus(campaign._id, 'failed');
      return;
    }
    const targetContacts = contacts.filter(c => c.group === campaign.contactGroup);
    if (targetContacts.length === 0) {
      updateCampaignStatus(campaign._id, 'failed');
      return;
    }

    // Generate messages (Section 4.6.1)
    const newMessages = targetContacts.map((contact, index) => {
      // Interpolate templates (Section 4.3.2)
      let body = template.content.replace(/{name}/g, contact.name).replace(/{mobile}/g, contact.mobile).replace(/{city}/g, contact.city).replace(/{custom}/g, `REF-${index + 100}`);
      return {
        _id: 'msg-' + generateId(),
        campaignId: campaign._id,
        mobile: contact.mobile,
        message: body,
        status: 'pending',
        timestamp: new Date().toISOString()
      };
    });
    setMessages(prev => [...newMessages, ...prev]);

    // Distribute among devices immediately based on Device Assignment Engine rules (Section 4.7)
    // Runs asynchronous distribution simulation
    simulateQueueProcessing(campaign._id, newMessages);
  };

  // Simulated queue and device distribution
  const simulateQueueProcessing = async (campaignId, pendingMsgs) => {
    let currentMsgs = [...pendingMsgs];

    // Process step-by-step to show the beautiful visualization
    for (let i = 0; i < currentMsgs.length; i++) {
      const msg = currentMsgs[i];

      // Get the freshest devices list from reference (Section 4.7)
      // Sort devices by available quota descending (Device Assignment priority)
      const availableDevices = devicesRef.current.filter(d => d.status === 'online' && d.usedToday < d.dailyLimit).sort((a, b) => b.dailyLimit - b.usedToday - (a.dailyLimit - a.usedToday));
      if (availableDevices.length === 0) {
        // No device available, message fails
        setMessages(prev => prev.map(m => m._id === msg._id ? {
          ...m,
          status: 'failed',
          errorReason: 'No online devices with available daily quota.'
        } : m));
        setCampaigns(prev => prev.map(c => c._id === campaignId ? {
          ...c,
          failedMessages: c.failedMessages + 1,
          status: c.sentMessages + c.failedMessages + 1 >= c.totalMessages ? 'completed' : c.status
        } : c));
        continue;
      }

      // Assign to the device with the highest remaining quota (Section 4.7)
      const assignedDevice = availableDevices[0];

      // Step 1: Assign to device in database (Section 4.6.2)
      setMessages(prev => prev.map(m => m._id === msg._id ? {
        ...m,
        status: 'assigned',
        deviceId: assignedDevice.deviceId
      } : m));
      logApi('GET', `/api/device/messages?deviceId=${assignedDevice.deviceId}`, undefined, JSON.stringify({
        messagesCount: 1
      }), 200);

      // Step 2: Trigger device visual activity (phone starts "sending")
      addDeviceMessageLog(assignedDevice.deviceId, `Processing message to ${msg.mobile}`, 'incoming');

      // Wait for network/sending delay (vibration effect!)
      await new Promise(resolve => setTimeout(resolve, 2500));

      // Simulate network conditions for delivery
      const isDelivered = Math.random() > 0.15; // 85% success rate simulation

      // Update Database and device counts
      if (isDelivered) {
        setMessages(prev => prev.map(m => m._id === msg._id ? {
          ...m,
          status: 'delivered',
          timestamp: new Date().toISOString()
        } : m));
        setDevices(prev => prev.map(d => d.deviceId === assignedDevice.deviceId ? {
          ...d,
          usedToday: d.usedToday + 1,
          battery: Math.max(5, d.battery - 1)
        } : d));
        addDeviceMessageLog(assignedDevice.deviceId, msg.message, 'outgoing');

        // Report status via Device API (Section 7)
        logApi('POST', '/api/device/status', JSON.stringify({
          messageId: msg._id,
          status: 'delivered',
          deviceId: assignedDevice.deviceId
        }), JSON.stringify({
          success: true
        }), 200);
        setCampaigns(prev => prev.map(c => {
          if (c._id === campaignId) {
            const nextSent = c.sentMessages + 1;
            const nextCompleted = nextSent + c.failedMessages >= c.totalMessages;
            return {
              ...c,
              sentMessages: nextSent,
              status: nextCompleted ? 'completed' : 'running'
            };
          }
          return c;
        }));
      } else {
        // Failed
        setMessages(prev => prev.map(m => m._id === msg._id ? {
          ...m,
          status: 'failed',
          errorReason: 'Network timeout / SMS transmission failure.'
        } : m));
        addDeviceMessageLog(assignedDevice.deviceId, `Failed sending to ${msg.mobile}: Gateway Error`, 'incoming');
        logApi('POST', '/api/device/status', JSON.stringify({
          messageId: msg._id,
          status: 'failed',
          errorReason: 'Gateway Error',
          deviceId: assignedDevice.deviceId
        }), JSON.stringify({
          success: true
        }), 200);
        setCampaigns(prev => prev.map(c => {
          if (c._id === campaignId) {
            const nextFailed = c.failedMessages + 1;
            const nextCompleted = c.sentMessages + nextFailed >= c.totalMessages;
            return {
              ...c,
              failedMessages: nextFailed,
              status: nextCompleted ? 'completed' : 'running'
            };
          }
          return c;
        }));
      }
    }
  };

  // Retry Failed Campaign (Section 4.5)
  const retryFailedCampaign = async campaignId => {
    logApi('POST', `/api/campaign/retry`, JSON.stringify({
      campaignId
    }), '...', 200);
    if (isBackendConnected) {
      try {
        await fetch(`${API_BASE}/api/campaign/retry`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            campaignId
          })
        });
        return;
      } catch (e) {}
    }
    const camp = campaigns.find(c => c._id === campaignId);
    if (!camp) return;

    // Set campaign back to running, reset stats
    setCampaigns(prev => prev.map(c => c._id === campaignId ? {
      ...c,
      status: 'running',
      sentMessages: 0,
      failedMessages: 0
    } : c));

    // Get the failed messages of this campaign and retry them
    const campMsgs = messages.filter(m => m.campaignId === campaignId);
    const msgsToRetry = campMsgs.map(m => ({
      ...m,
      status: 'pending',
      errorReason: undefined
    }));

    // Re-insert reset messages into active list
    setMessages(prev => prev.map(m => m.campaignId === campaignId ? {
      ...m,
      status: 'pending',
      errorReason: undefined
    } : m));

    // Distribute again
    simulateQueueProcessing(campaignId, msgsToRetry);
  };

  // Heartbeat simulation loops (Section 5)
  useEffect(() => {
    if (!isSimulating) return;

    // Heartbeat every 15 seconds (speeded up from 30s to make the app interactive and fun to watch!)
    const heartbeatInterval = setInterval(() => {
      const activeDevices = devicesRef.current.filter(d => d.status === 'online');
      activeDevices.forEach(device => {
        // Send a simulated device heartbeat (Section 5.4)
        const mockBatteryChange = Math.max(5, device.battery - (Math.random() > 0.7 ? 1 : 0)); // drain battery slowly

        logApi('POST', '/api/device/heartbeat', JSON.stringify({
          deviceId: device.deviceId,
          status: 'online',
          battery: mockBatteryChange
        }), JSON.stringify({
          success: true,
          timestamp: new Date().toISOString()
        }), 200);

        // Update battery and lastSeen in UI
        setDevices(prev => prev.map(d => d.deviceId === device.deviceId ? {
          ...d,
          battery: mockBatteryChange,
          lastSeen: new Date().toISOString()
        } : d));
      });
    }, 15000);

    // Scheduler Checker (Section 4.8) - checks for scheduled campaigns to trigger every 5 seconds
    const schedulerInterval = setInterval(() => {
      const scheduledCampaigns = campaignsRef.current.filter(c => c.status === 'scheduled');
      const now = new Date();
      scheduledCampaigns.forEach(campaign => {
        const campStartTime = new Date(campaign.startTime);
        if (campStartTime <= now) {
          // Trigger scheduled campaign!
          updateCampaignStatus(campaign._id, 'running');
          triggerCampaignMessages(campaign);
        }
      });
    }, 5000);
    return () => {
      clearInterval(heartbeatInterval);
      clearInterval(schedulerInterval);
    };
  }, [isSimulating, templates, contacts]);
  const clearApiLogs = () => setApiLogs([]);
  return <SystemContext.Provider value={{
    currentUser,
    devices,
    templates,
    contacts,
    campaigns,
    messages,
    apiLogs,
    isSimulating,
    login,
    logout,
    registerDevice,
    updateDeviceLimit,
    updateDeviceSettings,
    toggleDeviceStatus,
    createTemplate,
    updateTemplate,
    deleteTemplate,
    uploadContacts,
    deleteContactGroup,
    createCampaign,
    updateCampaignStatus,
    retryFailedCampaign,
    clearApiLogs,
    addDeviceMessageLog,
    deviceScreenLogs,
    toggleSimulation
  }}>
      {children}
    </SystemContext.Provider>;
};
export const useSystem = () => {
  const context = useContext(SystemContext);
  if (context === undefined) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
};
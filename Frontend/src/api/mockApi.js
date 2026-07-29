// Real API Service for AI Firewall Frontend
// Communicates with Express Backend API at http://localhost:5000

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

async function handleResponse(res) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errorMsg = data.error || data.message || `Request failed with status ${res.status}`;
    throw new Error(errorMsg);
  }
  return data;
}

export const apiService = {
  // POST /user/register
  async registerUser(firstName, emailId, password, role = 'user') {
    const res = await fetch(`${API_BASE_URL}/user/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ firstName, emailId, password, role })
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem('aif_token', data.token);
    }
    return data;
  },

  // POST /user/login
  async loginUser(emailId, password) {
    const res = await fetch(`${API_BASE_URL}/user/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ emailId, password })
    });
    const data = await handleResponse(res);
    if (data.token) {
      localStorage.setItem('aif_token', data.token);
    }
    return data;
  },

  // GET /user/me
  async getCurrentUser() {
    const token = localStorage.getItem('aif_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/user/me`, {
      method: 'GET',
      headers,
      credentials: 'include'
    });
    return await handleResponse(res);
  },

  // POST /user/logout
  async logoutUser() {
    const token = localStorage.getItem('aif_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      await fetch(`${API_BASE_URL}/user/logout`, {
        method: 'POST',
        headers,
        credentials: 'include'
      });
    } catch (e) {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('aif_token');
      localStorage.removeItem('aif_user');
      localStorage.removeItem('aif_admin');
      localStorage.removeItem('aif_admin_token');
    }
  },

  // POST /admin/login (Authenticates user credentials and ensures admin role)
  async loginAdmin(emailId, password) {
    const data = await this.loginUser(emailId, password);
    if (data.user?.role !== 'admin') {
      throw new Error('Access denied. This account does not have Security Administrator privileges.');
    }
    return {
      success: true,
      admin: {
        username: data.user.firstName,
        email: data.user.emailId,
        role: data.user.role
      },
      token: data.token
    };
  },

  // POST /proxy/chat
  async sendChatPrompt(promptText) {
    const token = localStorage.getItem('aif_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/proxy/chat`, {
      method: 'POST',
      headers,
      credentials: 'include',
      body: JSON.stringify({ prompt: promptText })
    });

    const data = await res.json().catch(() => ({}));

    if (res.status === 403) {
      return {
        success: false,
        firewallBlocked: true,
        message: `🛡️ AI FIREWALL BLOCKED THIS PROMPT: ${data.error || 'Security policy violation.'}`,
        details: data.details
      };
    }

    if (!res.ok) {
      throw new Error(data.error || `HTTP error ${res.status}`);
    }

    return {
      success: true,
      firewallBlocked: false,
      message: data.response || 'No response text returned from AI model.'
    };
  },

  // GET /admin/logs
  async fetchAdminLogs(page = 1, limit = 50) {
    const token = localStorage.getItem('aif_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/admin/logs?page=${page}&limit=${limit}`, {
      method: 'GET',
      headers,
      credentials: 'include'
    });

    const data = await handleResponse(res);
    const rawLogs = data.data || [];

    return rawLogs.map((log) => {
      let threatCategory = 'None';
      let reason = 'Cleared security scanners.';

      if (log.flags) {
        const activeFlags = Object.entries(log.flags)
          .filter(([_, info]) => info && info.flagged)
          .map(([type, info]) => `${type.toUpperCase()}: ${info.reason || 'Flagged'}`);

        if (activeFlags.length > 0) {
          threatCategory = Object.keys(log.flags)
            .filter((k) => log.flags[k]?.flagged)
            .map((k) => k.toUpperCase())
            .join(', ');
          reason = activeFlags.join(' | ');
        }
      }

      return {
        id: log._id || log.id,
        timestamp: log.createdAt || new Date().toISOString(),
        userId: log.user?.emailId || log.user?.firstName || log.ipAddress || 'Guest',
        userName: log.user?.firstName || 'User',
        prompt: log.prompt,
        status: log.action || 'ALLOWED',
        threatCategory,
        riskScore: log.action === 'BLOCKED' ? 0.95 : 0.05,
        reason,
        flags: log.flags
      };
    });
  },

  // GET /admin/stats
  async fetchAdminStats() {
    const token = localStorage.getItem('aif_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE_URL}/admin/stats`, {
      method: 'GET',
      headers,
      credentials: 'include'
    });

    const data = await handleResponse(res);
    return data.metrics || {};
  }
};

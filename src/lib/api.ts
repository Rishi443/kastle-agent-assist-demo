// API configuration for connecting to Kastle backend

const getApiUrl = () => {
  if (typeof window === 'undefined') return 'http://localhost:5001';
  
  const hostname = window.location.hostname;
  
  if (hostname === 'copilot.kastle.ai' || hostname === 'app.kastle.ai') {
    return 'https://kapi.prod1.kastle.ai';
  } else if (hostname === 'copilot.kastleai.com' || hostname === 'app.kastleai.com') {
    return 'https://kapi.staging.kastleai.com';
  }
  
  return 'http://localhost:5001';
};

export const API_URL = getApiUrl();

// Helper to get auth headers
export const getAuthHeaders = () => {
  // Get session token from cookies if using SuperTokens
  // For now, we'll use a simple auth header
  const token = typeof window !== 'undefined' ? localStorage.getItem('authToken') : '';
  
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

// API client for agent assist endpoints
export const agentAssistAPI = {
  async summarize(text: string) {
    const res = await fetch(`${API_URL}/agent-assist/summarize`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ text }),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to summarize');
    return res.json();
  },
  
  async score(text: string) {
    const res = await fetch(`${API_URL}/agent-assist/score`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ text }),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to score');
    return res.json();
  },
  
  async getLoan(loanId: string) {
    const res = await fetch(`${API_URL}/agent-assist/loans/${loanId}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to get loan');
    return res.json();
  },
  
  async saveCall(data: Record<string, unknown>) {
    const res = await fetch(`${API_URL}/agent-assist/calls`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(data),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to save call');
    return res.json();
  },
  
  async getCalls(userId?: string, limit = 50) {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    params.append('limit', limit.toString());
    
    const res = await fetch(`${API_URL}/agent-assist/calls?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to get calls');
    return res.json();
  },
  
  async getAnalytics(userId?: string, from?: string, to?: string) {
    const params = new URLSearchParams();
    if (userId) params.append('user_id', userId);
    if (from) params.append('from', from);
    if (to) params.append('to', to);
    
    const res = await fetch(`${API_URL}/agent-assist/analytics?${params}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    
    if (!res.ok) throw new Error('Failed to get analytics');
    return res.json();
  }
};

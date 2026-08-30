const BASE_URL = '/api';

async function request(endpoint, options = {}) {
  const token = localStorage.getItem('tsec_sentinel_token');
  const headers = {
    ...options.headers
  };

  if (!(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = 'Network request failed';
    try {
      const errData = await response.json();
      errorMsg = errData.error || errorMsg;
    } catch (e) {}
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  login: (username, password) => request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password })
  }),
  getMe: () => request('/auth/me'),

  // Students
  getStudents: (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, val);
      }
    });
    return request(`/students?${query.toString()}`);
  },
  getStudentById: (id) => request(`/students/${id}`),

  // Ingestion & Fusion
  previewUpload: (formData) => request('/upload/preview', {
    method: 'POST',
    body: formData
  }),
  fuseUpload: (formData) => request('/upload/fuse', {
    method: 'POST',
    body: formData
  }),

  // Risk Engine
  recomputeAllRisk: () => request('/risk/recompute-all', {
    method: 'POST'
  }),
  simulateWhatIf: (payload) => request('/risk/simulate-what-if', {
    method: 'POST',
    body: JSON.stringify(payload)
  }),
  previewRuleImpact: (candidateConfig) => request('/risk/preview-rule-impact', {
    method: 'POST',
    body: JSON.stringify(candidateConfig)
  }),

  // Rule Configuration
  getRuleConfig: () => request('/rule-config'),
  updateRuleConfig: (config) => request('/rule-config', {
    method: 'PUT',
    body: JSON.stringify(config)
  }),

  // Counselling
  getCounsellingLogs: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/counselling-logs${query ? `?${query}` : ''}`);
  },
  addCounsellingLog: (data) => request('/counselling-logs', {
    method: 'POST',
    body: JSON.stringify(data)
  }),
  updateCounsellingLog: (id, data) => request(`/counselling-logs/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data)
  }),

  // Notifications
  getNotifications: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/notifications${query ? `?${query}` : ''}`);
  },
  markNotificationActioned: (id) => request(`/notifications/${id}/action`, {
    method: 'PUT'
  }),
  resendNotification: (notification_id) => request('/notifications/resend', {
    method: 'POST',
    body: JSON.stringify({ notification_id })
  }),
  sendCustomNotification: (data) => request('/notifications/custom', {
    method: 'POST',
    body: JSON.stringify(data)
  }),

  // Analytics
  getOverview: () => request('/analytics/overview'),
  getBranchBreakdown: () => request('/analytics/branch-breakdown'),
  getSemesterBreakdown: () => request('/analytics/semester-breakdown'),
  getMonthlyAttendance: () => request('/analytics/monthly-attendance'),
  getCriticalWatchlist: () => request('/analytics/critical-watchlist'),

  // Sample Dataset
  loadSampleDataset: () => request('/seed/load-sample', {
    method: 'POST'
  }),

  // Supabase Integration
  getSupabaseStatus: () => request('/supabase/status'),
  saveSupabaseConfig: (url, key) => request('/supabase/config', {
    method: 'POST',
    body: JSON.stringify({ url, key })
  }),
  syncToSupabase: () => request('/supabase/sync', {
    method: 'POST'
  })
};

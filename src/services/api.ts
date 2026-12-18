declare global {
  interface ImportMeta {
    readonly env: Record<string, string>;
  }
}

const getApiBaseUrl = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl && envUrl.trim()) {
    return envUrl.trim();
  }
  if (typeof window !== 'undefined') {
    const isHttps = window.location.protocol === 'https:';
    const isRemote = window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1';
    if (isHttps || isRemote) {
      return '';
    }
  }
  return 'http://localhost:8000';
};

const TOKEN_KEY = 'nhaa_token';

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export class ApiError extends Error {
  status: number;
  data: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  const isFormData = options.body instanceof FormData;
  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(options.headers as Record<string, string> || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const baseUrl = getApiBaseUrl();
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    if (!response.ok) {
      let errorMessage = `HTTP error ${response.status}`;
      let errorData = null;

      try {
        errorData = await response.json();
        if (errorData.detail) {
          if (typeof errorData.detail === 'string') {
            errorMessage = errorData.detail;
          } else if (Array.isArray(errorData.detail)) {
            errorMessage = errorData.detail.map((err: any) => err.msg || JSON.stringify(err)).join(', ');
          }
        }
      } catch (e) {
        // Response was not JSON
      }

      if (response.status === 401) {
        setAuthToken(null);
      }

      throw new ApiError(response.status, errorMessage, errorData);
    }

    if (response.status === 204) {
      return {} as T;
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    const rawMsg = error instanceof Error ? error.message : String(error);
    const isNetworkErr = rawMsg.includes('Failed to fetch') || rawMsg.includes('NetworkError');
    const msg = isNetworkErr 
      ? 'Unable to connect to the NHAA API backend server. Please verify the backend is running.'
      : rawMsg;
    throw new ApiError(500, msg);
  }
}

export const api = {
  // Authentication
  auth: {
    signup: (data: any) => apiFetch<{ access_token: string; token_type: string; user: any }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    officialSignup: (data: any) => apiFetch<{ access_token: string; token_type: string; user: any }>('/api/auth/official-signup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    login: (email_or_phone: string, password: string) => apiFetch<{ access_token: string; token_type: string; user: any }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email_or_phone, password }),
    }),

    officialLogin: (official_id: string, password: string) => apiFetch<{ access_token: string; token_type: string; user: any }>('/api/auth/official-login', {
      method: 'POST',
      body: JSON.stringify({ official_id, password }),
    }),

    getMe: () => apiFetch<any>('/api/auth/me'),

    logout: () => apiFetch<{ message: string }>('/api/auth/logout', { method: 'POST' }),
  },

  // User Profile
  users: {
    getMe: () => apiFetch<any>('/api/users/me'),
    updateMe: (data: any) => apiFetch<any>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  },

  // Cases
  cases: {
    getMyCases: () => apiFetch<any[]>('/api/cases/my'),
    getCaseById: (id: string | number) => apiFetch<any>(`/api/cases/${id}`),
    createCase: (data: any) => apiFetch<any>('/api/cases', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  },

  // AI & Self Assessments
  assessments: {
    startConversation: (language?: string, initialIntent?: string) => apiFetch<any>('/api/assessments/conversation/start', {
      method: 'POST',
      body: JSON.stringify({ language: language || 'en', initial_intent: initialIntent }),
    }),

    sendConversationMessage: (data: { session_id: string; user_message: string; language?: string; current_stage?: string; question_id?: string; answered_question_ids?: string[]; answers?: any }) => apiFetch<any>('/api/assessments/conversation/message', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    sendSafetyMessage: (data: { session_id: string; user_message: string; language?: string; question_id?: string; answered_question_ids?: string[]; answers?: any }) => apiFetch<any>('/api/assessments/conversation/safety', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    sendIncidentMessage: (data: { session_id: string; user_message: string; language?: string; question_id?: string; answered_question_ids?: string[]; answers?: any }) => apiFetch<any>('/api/assessments/conversation/incident', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    completeConversation: (data: { session_id: string; full_narrative: string; language?: string; safety_answers?: any }) => apiFetch<any>('/api/assessments/conversation/complete', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    analyzeText: (data: { input_text: string; language?: string; answers?: any }) => apiFetch<any>('/api/assessments/text', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    analyzeVoice: (audioData: Blob | string, language?: string, durationSeconds?: number) => {
      const formData = new FormData();
      if (audioData instanceof Blob) {
        formData.append('audio_file', audioData, 'recording.webm');
      } else if (typeof audioData === 'string' && audioData.trim()) {
        formData.append('transcript', audioData);
      }
      if (language) {
        formData.append('language', language);
      }
      if (durationSeconds) {
        formData.append('duration_seconds', String(durationSeconds));
      }
      return apiFetch<any>('/api/assessments/voice', {
        method: 'POST',
        body: formData,
      });
    },

    createSelfAssessment: (data: any) => apiFetch<any>('/api/assessments', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

    getSelfAssessments: () => apiFetch<any[]>('/api/assessments'),

    getSelfAssessmentById: (id: number | string) => apiFetch<any>(`/api/assessments/${id}`),
  },

  // Location Tracking
  location: {
    share: (latitude: number, longitude: number, accuracy?: number) => apiFetch<any>('/api/location', {
      method: 'POST',
      body: JSON.stringify({ latitude, longitude, accuracy }),
    }),

    consent: (consent_type: string, accepted: boolean) => apiFetch<any>('/api/location/consent', {
      method: 'POST',
      body: JSON.stringify({ consent_type, accepted }),
    }),

    getStatus: () => apiFetch<any>('/api/location/status'),
  },

  // Referrals
  referrals: {
    create: (data: any) => apiFetch<any>('/api/referrals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
    getByCase: (caseId: number | string) => apiFetch<any[]>(`/api/referrals/case/${caseId}`),
  },

  // Notifications
  notifications: {
    getAll: () => apiFetch<any[]>('/api/notifications'),
    markRead: (id: number | string) => apiFetch<any>(`/api/notifications/${id}/read`, { method: 'PUT' }),
  },

  // Officer Portal
  officer: {
    getDashboard: () => apiFetch<any>('/api/officer/dashboard'),
    getCases: () => apiFetch<any[]>('/api/officer/cases'),
    assignCounsellor: (caseId: number | string, counsellorId: number | string) => apiFetch<any>(`/api/officer/cases/${caseId}/assign-counsellor`, {
      method: 'PUT',
      body: JSON.stringify({ counsellor_id: Number(counsellorId) }),
    }),
  },

  // Counsellor Portal
  counsellor: {
    getDashboard: () => apiFetch<any>('/api/counsellor/dashboard'),
    getCases: () => apiFetch<any[]>('/api/counsellor/cases'),
    addNote: (caseId: number | string, noteText: string, isPrivate: boolean = false) => apiFetch<any>(`/api/counsellor/cases/${caseId}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note_text: noteText, is_private: isPrivate }),
    }),
  },

  // Admin Portal
  admin: {
    getDashboard: () => apiFetch<any>('/api/admin/dashboard'),
    getUsers: () => apiFetch<any[]>('/api/admin/users'),
    getOfficialRequests: () => apiFetch<any[]>('/api/admin/official-requests'),
    approveOfficial: (userId: number | string) => apiFetch<any>(`/api/admin/official-requests/${userId}/approve`, { method: 'POST' }),
    rejectOfficial: (userId: number | string) => apiFetch<any>(`/api/admin/official-requests/${userId}/reject`, { method: 'POST' }),
    updateUserRole: (userId: number | string, role: string) => apiFetch<any>(`/api/admin/users/${userId}/role`, {
      method: 'PUT',
      body: JSON.stringify({ role }),
    }),
    getAuditLogs: () => apiFetch<any[]>('/api/admin/audit-logs'),
  },

  // Counselling Services
  counselling: {
    createRequest: (data: any) => apiFetch<any>('/api/counselling/request', {
      method: 'POST',
      body: JSON.stringify(data),
    }).catch(() => data),
    getRequests: () => apiFetch<any[]>('/api/counselling/requests').catch(() => []),
    acceptRequest: (id: string | number) => apiFetch<any>('/api/counselling/accept', {
      method: 'POST',
      body: JSON.stringify({ request_id: id }),
    }).catch(() => ({ success: true })),
    getSession: (id: string | number) => apiFetch<any>(`/api/counselling/session/${id}`).catch(() => ({ id })),
    addNotes: (id: string | number, notes: string) => apiFetch<any>('/api/counselling/notes', {
      method: 'POST',
      body: JSON.stringify({ request_id: id, notes }),
    }).catch(() => ({ success: true })),
    scheduleFollowup: (id: string | number, data: any) => apiFetch<any>('/api/counselling/followup', {
      method: 'POST',
      body: JSON.stringify({ request_id: id, ...data }),
    }).catch(() => ({ success: true })),
    escalateCase: (id: string | number, reason: string) => apiFetch<any>('/api/counselling/escalate', {
      method: 'POST',
      body: JSON.stringify({ request_id: id, reason }),
    }).catch(() => ({ success: true })),
  },
};

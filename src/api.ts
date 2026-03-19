import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api' });

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

API.interceptors.response.use(res => res, err => {
  if (err.response?.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.reload();
  }
  return Promise.reject(err);
});

export interface Job {
  id?: number;
  companyName: string;
  role: string;
  status: string;
  appliedDate: string;
  jobDescription: string;
  notes: string;
  resumeUrl?: string;
}

export interface PageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
}

export interface Reminder {
  id?: number;
  jobId: number;
  companyName?: string;
  reminderDate: string;
  message: string;
  notified?: boolean;
}

export interface Analytics {
  totalApplications: number;
  countByStatus: Record<string, number>;
  monthlyTrends: Record<string, number>;
}

export interface AuthResponse {
  token: string;
  email: string;
  name: string;
}

// Auth
export const register = (name: string, email: string, password: string) =>
  API.post<AuthResponse>('/auth/register', { name, email, password });
export const login = (email: string, password: string) =>
  API.post<AuthResponse>('/auth/login', { email, password });

// Jobs
export const getJobs = (params: { status?: string; page?: number; size?: number }) =>
  API.get<PageResponse<Job>>('/jobs', { params });
export const createJob = (job: Omit<Job, 'id'>) => API.post<Job>('/jobs', job);
export const updateJob = (id: number, job: Omit<Job, 'id'>) => API.put<Job>(`/jobs/${id}`, job);
export const deleteJob = (id: number) => API.delete(`/jobs/${id}`);
export const uploadResume = (id: number, file: File) => {
  const fd = new FormData();
  fd.append('file', file);
  return API.post<Job>(`/jobs/${id}/upload-resume`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// Reminders
export const getReminders = (params: { notified?: string; page?: number; size?: number }) =>
  API.get<PageResponse<Reminder>>('/reminders', { params });
export const createReminder = (r: { jobId: number; reminderDate: string; message: string }) =>
  API.post<Reminder>('/reminders', r);
export const sendTestReminder = () => API.post('/reminders/test-email');

// Analytics
export const getAnalytics = () => API.get<Analytics>('/analytics');

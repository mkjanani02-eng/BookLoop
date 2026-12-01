import type {
  AdminOverview,
  AuthResponse,
  Book,
  CreditTransaction,
  ExchangeRequest,
  NotificationItem,
  PublicStats,
  SmartMatchProposal,
  SmartMatchRunResult,
  StudentProfile,
  WishlistItem,
} from '../types';

const API_BASE = 'https://bookloop-backend-u90h.onrender.com/api';

function getToken(): string | null {
  return localStorage.getItem('bookloop_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorMessage = `Request failed (${response.status})`;
    try {
      const errData = await response.json();
      if (errData.message) errorMessage = errData.message;
      else if (errData.error) errorMessage = errData.error;
    } catch {
      // Ignore parse failure
    }
    throw new Error(errorMessage);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json();
}

export const api = {
  // Public
  getPublicStats: () => request<PublicStats>('/public/stats'),

  // Auth
  login: (email: string, password: string) =>
    request<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),

  register: (payload: {
    fullName: string;
    email: string;
    studentId: string;
    department: string;
    yearOfStudy: string;
    password: string;
  }) =>
    request<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  demoLogin: (email?: string) =>
    request<AuthResponse>('/auth/demo', {
      method: 'POST',
      body: JSON.stringify({ email: email || 'harshita@msec.edu.in' }),
    }),

  getCurrentUser: () => request<StudentProfile>('/auth/me'),

  updateProfile: (payload: {
    fullName: string;
    department: string;
    yearOfStudy: string;
  }) =>
    request<StudentProfile>('/students/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  getStudentPublicProfile: (id: number) => request<StudentProfile>(`/students/${id}`),

  // Books
  getBooks: (params?: {
    q?: string;
    subject?: string;
    department?: string;
    minCondition?: number;
    availableOnly?: boolean;
    sort?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.q) query.set('q', params.q);
    if (params?.subject && params.subject !== 'ALL') query.set('subject', params.subject);
    if (params?.department && params.department !== 'ALL') query.set('department', params.department);
    if (params?.minCondition) query.set('minCondition', String(params.minCondition));
    if (params?.availableOnly) query.set('availableOnly', 'true');
    if (params?.sort) query.set('sort', params.sort);
    const qs = query.toString();
    return request<Book[]>(`/books${qs ? `?${qs}` : ''}`);
  },

  getMyBooks: () => request<Book[]>('/books/my'),

  getBookById: (id: number) => request<Book>(`/books/${id}`),

  createBook: (payload: {
    title: string;
    author: string;
    isbn: string;
    subject: string;
    edition: string;
    description: string;
    coverUrl: string;
    conditionScore: number;
    available: boolean;
  }) =>
    request<Book>('/books', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateBook: (
    id: number,
    payload: {
      title: string;
      author: string;
      isbn: string;
      subject: string;
      edition: string;
      description: string;
      coverUrl: string;
      conditionScore: number;
      available: boolean;
    }
  ) =>
    request<Book>(`/books/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  toggleBookAvailability: (id: number, available: boolean) =>
    request<Book>(`/books/${id}/availability`, {
      method: 'PATCH',
      body: JSON.stringify({ available }),
    }),

  deleteBook: (id: number) =>
    request<void>(`/books/${id}`, {
      method: 'DELETE',
    }),

  // Wishlist
  getMyWishlist: () => request<WishlistItem[]>('/wishlist/my'),

  addWishlistItem: (payload: {
    title: string;
    author: string;
    subject: string;
    isbn: string;
    preferredCondition: number | null;
  }) =>
    request<WishlistItem>('/wishlist', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateWishlistItem: (
    id: number,
    payload: {
      title: string;
      author: string;
      subject: string;
      isbn: string;
      preferredCondition: number | null;
    }
  ) =>
    request<WishlistItem>(`/wishlist/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  deleteWishlistItem: (id: number) =>
    request<void>(`/wishlist/${id}`, {
      method: 'DELETE',
    }),

  // Exchange Requests
  getMyRequests: () =>
    request<{ incoming: ExchangeRequest[]; outgoing: ExchangeRequest[] }>('/requests/my'),

  createExchangeRequest: (payload: {
    offeredBookId: number;
    requestedBookId: number;
    message: string;
  }) =>
    request<ExchangeRequest>('/requests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateRequestAction: (id: number, action: 'accept' | 'reject' | 'cancel' | 'complete') =>
    request<ExchangeRequest>(`/requests/${id}/${action}`, {
      method: 'POST',
    }),

  // Smart Match Engine
  runSmartMatch: (demoOnly = false) =>
    request<SmartMatchRunResult>(`/smart-match/run?demoOnly=${demoOnly}`, {
      method: 'POST',
    }),

  getSmartMatches: () => request<SmartMatchRunResult>('/smart-match'),

  confirmSmartMatch: (id: number) =>
    request<SmartMatchProposal>(`/smart-match/${id}/confirm`, {
      method: 'POST',
    }),

  rejectSmartMatch: (id: number) =>
    request<SmartMatchProposal>(`/smart-match/${id}/reject`, {
      method: 'POST',
    }),

  resetDemoDataset: () =>
    request<{ message: string }>('/smart-match/reset-demo', {
      method: 'POST',
    }),

  // Credits & Exchange History
  getMyCredits: () =>
    request<{
      balance: number;
      earned: number;
      used: number;
      transactions: CreditTransaction[];
    }>('/credits/my'),

  getExchangeHistory: () =>
    request<{
      cycles: SmartMatchProposal[];
      directRequests: ExchangeRequest[];
    }>('/exchanges/history'),

  // Notifications
  getNotifications: () => request<NotificationItem[]>('/notifications'),

  markNotificationRead: (id: number) =>
    request<void>(`/notifications/${id}/read`, { method: 'POST' }),

  markAllNotificationsRead: () =>
    request<void>('/notifications/read-all', { method: 'POST' }),

  // Admin
  getAdminOverview: () => request<AdminOverview>('/admin/overview'),

  adminDeleteBook: (id: number) =>
    request<void>(`/admin/books/${id}`, { method: 'DELETE' }),
};

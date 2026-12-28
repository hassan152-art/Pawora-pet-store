import type {
  AdminStats,
  NewsletterSubscriber,
  Order,
  OrderStatus,
  PayStatus,
  Product,
  PublicUser,
  StoreConfig,
  StoreSettings,
  TrackedOrder,
} from '../types/store';

// In-memory session token (never persisted to localStorage)
let authToken: string | null = null;

export function setAuthToken(token: string | null): void {
  authToken = token;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
    body?: unknown;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    'X-Requested-With': 'PaworaClient',
  };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }
  if (authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const res = await fetch(path, {
    method: options.method || 'GET',
    headers,
    credentials: 'same-origin',
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : `Request failed (${res.status})`;
    throw new ApiError(message, res.status);
  }
  return data as T;
}

export const api = {
  getConfig: () => apiRequest<StoreConfig>('/api/config'),
  getMe: () => apiRequest<{ user: PublicUser | null }>('/api/me'),

  login: async (payload: { email: string; password: string }) => {
    const res = await apiRequest<{ user: PublicUser; token: string }>('/api/login', {
      method: 'POST',
      body: payload,
    });
    setAuthToken(res.token);
    return res.user;
  },

  logout: async () => {
    try {
      await apiRequest<{ ok: boolean }>('/api/logout', { method: 'POST' });
    } finally {
      setAuthToken(null);
    }
  },

  getProducts: (params?: { cat?: string; sub?: string; q?: string }) => {
    const qs = new URLSearchParams();
    if (params?.cat) qs.set('cat', params.cat);
    if (params?.sub) qs.set('sub', params.sub);
    if (params?.q) qs.set('q', params.q);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiRequest<Product[]>(`/api/products${suffix}`);
  },

  createOrder: (payload: {
    name: string;
    email: string;
    phone: string;
    address: string;
    area: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
    payment: string;
    receipt: string;
    currency: string;
    items: Array<{ id: number; qty: number }>;
  }) =>
    apiRequest<{ order: TrackedOrder; token: string }>('/api/orders', {
      method: 'POST',
      body: payload,
    }),

  trackOrder: (id: number, token: string) =>
    apiRequest<TrackedOrder>(`/api/track/${id}`, { method: 'POST', body: { token } }),
  resendReceipt: (id: number, token: string, receipt: string) =>
    apiRequest<TrackedOrder>(`/api/track/${id}/receipt`, { method: 'POST', body: { token, receipt } }),
  getReceipt: (id: number) => apiRequest<{ receipt: string }>(`/api/admin/orders/${id}/receipt`),

  subscribeNewsletter: (email: string) =>
    apiRequest<{ ok: boolean; alreadySubscribed?: boolean }>('/api/newsletter', {
      method: 'POST',
      body: { email },
    }),

  // Admin
  getAdminBootstrapStatus: () =>
    apiRequest<{ needsSetup: boolean; managedByEnv: boolean }>('/api/admin/bootstrap-status'),

  bootstrapAdmin: async (payload: { name: string; email: string; password: string }) => {
    const res = await apiRequest<{ user: PublicUser; token: string }>('/api/admin/bootstrap', {
      method: 'POST',
      body: payload,
    });
    setAuthToken(res.token);
    return res.user;
  },

  getAdminStats: () => apiRequest<AdminStats>('/api/admin/stats'),
  getAdminProducts: () => apiRequest<Product[]>('/api/admin/products'),
  saveAdminProduct: (payload: Partial<Product>) =>
    apiRequest<Product>('/api/admin/products', {
      method: 'POST',
      body: payload,
    }),
  deleteAdminProduct: (id: number) =>
    apiRequest<{ ok: boolean }>(`/api/admin/products/${id}`, { method: 'DELETE' }),

  getAdminOrders: () => apiRequest<Order[]>('/api/admin/orders'),
  updateAdminOrder: (id: number, patch: { status?: OrderStatus; pay_status?: PayStatus }) =>
    apiRequest<Order>(`/api/admin/orders/${id}`, {
      method: 'PATCH',
      body: patch,
    }),

  getAdminUsers: () => apiRequest<PublicUser[]>('/api/admin/users'),
  getAdminNewsletter: () => apiRequest<NewsletterSubscriber[]>('/api/admin/newsletter'),
  getAdminSettings: () => apiRequest<StoreSettings>('/api/admin/settings'),
  saveAdminSettings: (payload: StoreSettings) =>
    apiRequest<StoreSettings>('/api/admin/settings', {
      method: 'POST',
      body: payload,
    }),
};

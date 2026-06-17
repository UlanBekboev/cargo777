const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('cargo_token');
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || 'Ошибка запроса');
  }
  return data as T;
}

export interface User {
  id: number;
  phone: string;
  fullName: string;
  uniqueCode: string;
  role: string;
  createdAt: string;
}

export interface Package {
  id: number;
  trackCode: string;
  itemName: string | null;
  status: string;
  userId: number;
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface AdminPackage extends Package {
  user: { id: number; fullName: string; phone: string; uniqueCode: string };
}

export interface AdminUser {
  id: number;
  fullName: string;
  phone: string;
  uniqueCode: string;
  role: string;
  createdAt: string;
  _count: { packages: number };
}

export interface AdminStats {
  users: number;
  packages: number;
  byStatus: Record<string, number>;
}

export interface PublicPackage {
  trackCode:   string;
  itemName:    string | null;
  status:      string;
  createdAt:   string;
  ownerName:   string;
  statusLabel: { ru: string; ky: string; color: string };
}

export const api = {
  auth: {
    sendOtp: (phone: string) =>
      request<{ message: string; devCode?: string }>('/auth/send-otp', {
        method: 'POST',
        body: JSON.stringify({ phone }),
      }),

    register: (data: { fullName: string; phone: string; password: string; otpCode: string }) =>
      request<AuthResponse>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),

    login: (data: { phone: string; password: string }) =>
      request<AuthResponse>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),

    me: () => request<User>('/auth/me'),

    changePassword: (data: { oldPassword: string; newPassword: string }) =>
      request<{ message: string }>('/auth/change-password', { method: 'PATCH', body: JSON.stringify(data) }),
  },

  packages: {
    list: () => request<Package[]>('/packages'),

    track: (code: string) =>
      request<PublicPackage>(`/packages/track/${encodeURIComponent(code)}`),

    add: (data: { trackCode: string; itemName?: string }) =>
      request<Package>('/packages', { method: 'POST', body: JSON.stringify(data) }),

    delete: (id: number) =>
      request<Package>(`/packages/${id}`, { method: 'DELETE' }),
  },

  admin: {
    stats: () => request<AdminStats>('/admin/stats'),

    packages: (params?: { search?: string; status?: string }) => {
      const q = new URLSearchParams();
      if (params?.search) q.set('search', params.search);
      if (params?.status) q.set('status', params.status);
      return request<AdminPackage[]>(`/admin/packages${q.toString() ? '?' + q : ''}`);
    },

    updateStatus: (id: number, status: string) =>
      request<AdminPackage>(`/admin/packages/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),

    users: () => request<AdminUser[]>('/admin/users'),

    makeAdmin: (id: number) =>
      request<{ id: number; role: string }>(`/admin/users/${id}/make-admin`, { method: 'PATCH' }),

    findUser: (q: string) =>
      request<{ id: number; fullName: string; phone: string; uniqueCode: string } | null>(
        `/admin/find-user?q=${encodeURIComponent(q)}`
      ),

    addPackageForUser: (data: { userQuery: string; trackCode: string; itemName?: string; status?: string }) =>
      request<AdminPackage>('/admin/packages/add-for-user', {
        method: 'POST',
        body: JSON.stringify(data),
      }),

    exportPackages: () => downloadFile('/admin/export/packages', 'packages.xlsx'),
    exportUsers:    () => downloadFile('/admin/export/users',    'users.xlsx'),
  },
};

/** Helper: download file from API */
async function downloadFile(path: string, filename: string) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('cargo_token') : null;
  const res   = await fetch(`${BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Ошибка экспорта');
  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

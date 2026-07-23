/**
 * BizFlow API client
 * Token stored in localStorage under 'bizflow-token'
 */

const BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? 'http://localhost:4000'
const TOKEN_KEY = 'bizflow-token'

// ─── Token helpers ────────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}
export function setToken(t: string) {
  localStorage.setItem(TOKEN_KEY, t)
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY)
}

// ─── Core request ─────────────────────────────────────────────────────────────

// Convert snake_case keys from PostgreSQL rows to camelCase
function toCamel(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(toCamel)
  if (obj !== null && typeof obj === 'object') {
    return Object.fromEntries(
      Object.entries(obj as Record<string, unknown>).map(([k, v]) => [
        k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()),
        toCamel(v),
      ])
    )
  }
  return obj
}

async function req<T = unknown>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T> {
  const token = getToken()
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const data = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error((data as { error?: string }).error ?? 'Request failed')
  }
  return toCamel(await res.json()) as T
}

const get  = <T>(path: string)                  => req<T>('GET',    path)
const post = <T>(path: string, body: unknown)   => req<T>('POST',   path, body)
const patch= <T>(path: string, body: unknown)   => req<T>('PATCH',  path, body)
const del  = <T>(path: string)                  => req<T>('DELETE', path)

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface ApiUser {
  id: string; email: string; name: string; role: string; tenantId: string | null
}
export interface ApiTenant {
  id: string; name: string; industry: string; plan: string
  logoUrl: string | null; expiryDate: string | null; allowedModules: string[]
}
export interface LoginResponse {
  token: string; user: ApiUser; tenant: ApiTenant | null
}

export const authApi = {
  login: (email: string, password: string) =>
    post<LoginResponse>('/api/auth/login', { email, password }),
  me: () => get<{ user: ApiUser; tenant: ApiTenant | null }>('/api/auth/me'),
  changePassword: (currentPassword: string, newPassword: string) =>
    post('/api/auth/change-password', { currentPassword, newPassword }),
}

// ─── Super Admin ──────────────────────────────────────────────────────────────

export const adminApi = {
  getTenants:     ()                        => get<unknown[]>('/api/admin/tenants'),
  createTenant:   (data: unknown)           => post<unknown>('/api/admin/tenants', data),
  updateTenant:   (id: string, data: unknown) => patch<unknown>(`/api/admin/tenants/${id}`, data),
  deleteTenant:   (id: string)              => del<unknown>(`/api/admin/tenants/${id}`),
  getTenantUsers: (id: string)              => get<unknown[]>(`/api/admin/tenants/${id}/users`),
  addTenantUser:  (id: string, data: unknown) => post<unknown>(`/api/admin/tenants/${id}/users`, data),
  getStats:       ()                        => get<unknown>('/api/admin/stats'),
}

// ─── Donors ───────────────────────────────────────────────────────────────────

export const donorsApi = {
  list:   (params?: { search?: string; status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/donors${qs}`)
  },
  get:    (id: string)             => get<unknown>(`/api/donors/${id}`),
  create: (data: unknown)          => post<unknown>('/api/donors', data),
  update: (id: string, data: unknown) => patch<unknown>(`/api/donors/${id}`, data),
  delete: (id: string)             => del<unknown>(`/api/donors/${id}`),
  followups: (id: string)          => get<unknown[]>(`/api/donors/${id}/followups`),
  reminders: (id: string)          => get<unknown[]>(`/api/donors/${id}/reminders`),
}

// ─── Donations ────────────────────────────────────────────────────────────────

export const donationsApi = {
  list:   (params?: { donorId?: string; year?: string; month?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/donations${qs}`)
  },
  create: (data: unknown)          => post<unknown>('/api/donations', data),
  update: (id: string, data: unknown) => patch<unknown>(`/api/donations/${id}`, data),
  delete: (id: string)             => del<unknown>(`/api/donations/${id}`),
}

// ─── Followups ────────────────────────────────────────────────────────────────

export const followupsApi = {
  list:           (params?: { donorId?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/followups${qs}`)
  },
  create:         (data: unknown)    => post<unknown>('/api/followups', data),
  delete:         (id: string)       => del<unknown>(`/api/followups/${id}`),
  listReminders:  (params?: { donorId?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/followups/reminders${qs}`)
  },
  createReminder: (data: unknown)    => post<unknown>('/api/followups/reminders', data),
  updateReminder: (id: string, data: unknown) => patch<unknown>(`/api/followups/reminders/${id}`, data),
  deleteReminder: (id: string)       => del<unknown>(`/api/followups/reminders/${id}`),
}

// ─── Beneficiaries ────────────────────────────────────────────────────────────

export const customersApi = {
  list:          (params?: { search?: string; status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/customers${qs}`)
  },
  create:        (data: unknown)    => post<unknown>('/api/customers', data),
  update:        (id: string, data: unknown) => patch<unknown>(`/api/customers/${id}`, data),
  delete:        (id: string)       => del<unknown>(`/api/customers/${id}`),
  followups:     (id: string)       => get<unknown[]>(`/api/customers/${id}/followups`),
  addFollowup:   (id: string, data: unknown) => post<unknown>(`/api/customers/${id}/followups`, data),
  deleteFollowup:(id: string, fid: string) => del<unknown>(`/api/customers/${id}/followups/${fid}`),
  spends:        (id: string)       => get<unknown[]>(`/api/customers/${id}/spends`),
  addSpend:      (id: string, data: unknown) => post<unknown>(`/api/customers/${id}/spends`, data),
  deleteSpend:   (id: string, sid: string) => del<unknown>(`/api/customers/${id}/spends/${sid}`),
  allFollowups:  ()                 => get<unknown[]>('/api/customers/all-followups'),
  allSpends:     ()                 => get<unknown[]>('/api/customers/all-spends'),
}

// ─── Events ───────────────────────────────────────────────────────────────────

export const eventsApi = {
  list:   (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/events${qs}`)
  },
  create: (data: unknown)          => post<unknown>('/api/events', data),
  update: (id: string, data: unknown) => patch<unknown>(`/api/events/${id}`, data),
  delete: (id: string)             => del<unknown>(`/api/events/${id}`),
}

// ─── Members ──────────────────────────────────────────────────────────────────

export const membersApi = {
  list:   (params?: { status?: string }) => {
    const qs = params ? '?' + new URLSearchParams(params as Record<string,string>).toString() : ''
    return get<unknown[]>(`/api/members${qs}`)
  },
  create: (data: unknown)          => post<unknown>('/api/members', data),
  update: (id: string, data: unknown) => patch<unknown>(`/api/members/${id}`, data),
  delete: (id: string)             => del<unknown>(`/api/members/${id}`),
}

// ─── Campaigns ────────────────────────────────────────────────────────────────

export const campaignsApi = {
  list:          ()                 => get<unknown[]>('/api/campaigns'),
  create:        (data: unknown)    => post<unknown>('/api/campaigns', data),
  update:        (id: string, data: unknown) => patch<unknown>(`/api/campaigns/${id}`, data),
  delete:        (id: string)       => del<unknown>(`/api/campaigns/${id}`),
  registrations: (id: string)       => get<unknown[]>(`/api/campaigns/${id}/registrations`),
  // Public (no auth)
  publicBySlug:  (slug: string)     => get<unknown>(`/api/public/campaigns/slug/${slug}`),
  publicRegister:(slug: string, responses: Record<string, string>) =>
    post<unknown>(`/api/public/campaigns/slug/${slug}/register`, { responses }),
}

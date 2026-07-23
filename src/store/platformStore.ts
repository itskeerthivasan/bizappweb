import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { PLATFORM_TENANTS, type TenantRecord } from '@/data/adminData'
import type { TenantNotification } from '@/types'
import { randomId } from '@/lib/utils'

interface PlatformState {
  tenants: TenantRecord[]
  createTenant: (t: Omit<TenantRecord, 'id' | 'notifications'>) => void
  updateTenant: (id: string, updates: Partial<TenantRecord>) => void
  sendNotification: (tenantId: string, n: Omit<TenantNotification, 'id' | 'read'>) => void
  markNotificationRead: (tenantId: string, nid: string) => void
  getTenantByEmail: (email: string) => TenantRecord | undefined
}

export const usePlatformStore = create<PlatformState>()(
  persist(
    (set, get) => ({
      tenants: PLATFORM_TENANTS,

      createTenant: (t) =>
        set(s => ({ tenants: [...s.tenants, { ...t, id: randomId(), notifications: [] }] })),

      updateTenant: (id, updates) =>
        set(s => ({ tenants: s.tenants.map(t => t.id === id ? { ...t, ...updates } : t) })),

      sendNotification: (tenantId, n) =>
        set(s => ({
          tenants: s.tenants.map(t =>
            t.id === tenantId
              ? { ...t, notifications: [{ ...n, id: randomId(), read: false }, ...t.notifications] }
              : t
          ),
        })),

      markNotificationRead: (tenantId, nid) =>
        set(s => ({
          tenants: s.tenants.map(t =>
            t.id === tenantId
              ? { ...t, notifications: t.notifications.map(n => n.id === nid ? { ...n, read: true } : n) }
              : t
          ),
        })),

      getTenantByEmail: (email) =>
        get().tenants.find(t => t.ownerEmail.toLowerCase() === email.toLowerCase()),
    }),
    {
      name: 'bizflow-platform',
      version: 2,
      migrate: (state: unknown, fromVersion: number) => {
        const s = state as { tenants?: Record<string, unknown>[] }
        if (fromVersion < 2 && Array.isArray(s?.tenants)) {
          return {
            ...s,
            tenants: s.tenants.map((t) => {
              const modules = (t.allowedModules as string[] | undefined) ?? []
              return {
                ...t,
                allowedModules: modules.includes('campaigns') ? modules : [...modules, 'campaigns'],
              }
            }),
          }
        }
        return s
      },
    }
  )
)

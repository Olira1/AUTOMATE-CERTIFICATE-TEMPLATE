import type { AppData, AuditEvent, User } from '../../types/domain'

export function createRecordId(prefix: string) {
  return `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`}`
}

export function appendSystemAudit(data: AppData, actor: User, action: string, target: string): AuditEvent[] {
  return [
    { id: createRecordId('audit'), actorUserId: actor.id, action, target, occurredAt: new Date().toISOString() },
    ...data.auditEvents,
  ]
}

export function formatDate(value: string) {
  return new Date(value).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '').join('') || 'U'
}

export function roleName(role: User['role']) {
  if (role === 'system_admin') return 'System Admin'
  if (role === 'fashion_admin') return 'Fashion Design Admin'
  return 'Student'
}

import type { UserRole } from '../types/domain'

export const roleHome: Record<UserRole, string> = {
  system_admin: '/system/dashboard',
  fashion_admin: '/center/dashboard',
  student: '/student/dashboard',
}

export const roleLabel: Record<UserRole, string> = {
  system_admin: 'System administrator',
  fashion_admin: 'Fashion center admin',
  student: 'Student',
}

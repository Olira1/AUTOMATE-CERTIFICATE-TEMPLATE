export type UserRole = 'system_admin' | 'fashion_admin' | 'student'
export type AccountStatus = 'active' | 'inactive'
export type TrainingStatus = 'enrolled' | 'in_progress' | 'completed' | 'paused'
export type CertificateStatus = 'pending' | 'issued' | 'revoked'
export type PaymentMethod = 'cash' | 'bank_transfer'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: AccountStatus
  phone?: string
  studentId?: string
  createdAt: string
}

export interface TrainingProgram {
  id: string
  name: string
  description: string
  durationMonths: number
  feeEtb: number
  status: 'active' | 'archived'
  createdAt: string
}

export interface Enrollment {
  id: string
  studentUserId: string
  programId: string
  startedAt: string
  expectedCompletionAt: string
  status: TrainingStatus
  completedAt?: string
  completionConfirmedBy?: string
}

export interface Payment {
  id: string
  studentUserId: string
  enrollmentId: string
  amountEtb: number
  method: PaymentMethod
  paidAt: string
  reference?: string
  status: 'confirmed' | 'reversed'
}

export interface Certificate {
  id: string
  certificateNumber: string
  studentUserId: string
  enrollmentId: string
  status: CertificateStatus
  issuedAt?: string
  revokedAt?: string
  revocationReason?: string
}

export interface InstitutionSettings {
  name: string
  address: string
  email: string
  phone: string
  website: string
  description: string
  logoDataUrl?: string
  sealDataUrl?: string
  signatureDataUrl?: string
  requireFullPaymentForCertificate: boolean
}

export interface AuditEvent {
  id: string
  actorUserId: string
  action: string
  target: string
  occurredAt: string
}

export interface SystemSettings {
  currency: 'ETB'
  dateFormat: 'en-GB' | 'en-US'
  demoMode: true
  platformName: string
  supportEmail: string
  sessionTimeoutMinutes: number
  maintenanceMode: boolean
  adminTwoFactorDemo: boolean
  loginNotificationsDemo: boolean
}

export interface AppData {
  users: User[]
  programs: TrainingProgram[]
  enrollments: Enrollment[]
  payments: Payment[]
  certificates: Certificate[]
  institution: InstitutionSettings
  systemSettings: SystemSettings
  auditEvents: AuditEvent[]
}

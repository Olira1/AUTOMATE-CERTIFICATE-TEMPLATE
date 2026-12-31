import type { AppData, CertificateStatus, Enrollment, FeeAssignment, Payment, TrainingStatus } from '../types/domain'

export interface EnrollmentFinance {
  assignedEtb: number
  discountEtb: number
  netFeeEtb: number
  confirmedPaymentsEtb: number
  outstandingEtb: number
}

export function getEnrollmentFinance(data: AppData, enrollmentId: string): EnrollmentFinance {
  const assignment = data.feeAssignments.find((item) => item.enrollmentId === enrollmentId)
  const programId = data.enrollments.find((item) => item.id === enrollmentId)?.programId
  const assignedEtb = assignment?.assignedAmountEtb ?? data.programs.find((item) => item.id === programId)?.feeEtb ?? 0
  const discountEtb = assignment?.discountAmountEtb ?? 0
  const netFeeEtb = Math.max(0, assignedEtb - discountEtb)
  const confirmedPaymentsEtb = data.payments.filter((item) => item.enrollmentId === enrollmentId && item.status === 'confirmed').reduce((sum, item) => sum + item.amountEtb, 0)
  return { assignedEtb, discountEtb, netFeeEtb, confirmedPaymentsEtb, outstandingEtb: Math.max(0, netFeeEtb - confirmedPaymentsEtb) }
}

export function getFinancialSummary(data: AppData) {
  const enrollments = data.enrollments
  const expectedEtb = enrollments.reduce((sum, enrollment) => sum + getEnrollmentFinance(data, enrollment.id).netFeeEtb, 0)
  const collectedEtb = data.payments.filter((payment) => payment.status === 'confirmed').reduce((sum, payment) => sum + payment.amountEtb, 0)
  return { expectedEtb, collectedEtb, outstandingEtb: enrollments.reduce((sum, enrollment) => sum + getEnrollmentFinance(data, enrollment.id).outstandingEtb, 0) }
}

export interface AdminBatchCollection {
  fashionAdminUserId: string
  fashionAdminName: string
  batchName: string
  confirmedEtb: number
  reversedEtb: number
  paymentCount: number
}

export function getAdminBatchCollections(data: AppData): AdminBatchCollection[] {
  const admins = data.users.filter((user) => user.role === 'fashion_admin')
  const batches = [...new Set(data.enrollments.map((enrollment) => enrollment.batchName || 'Batch Unassigned'))]
  return admins.flatMap((admin) => batches.map((batchName) => {
    const enrollmentIds = new Set(data.enrollments.filter((enrollment) => (enrollment.batchName || 'Batch Unassigned') === batchName).map((enrollment) => enrollment.id))
    const payments = data.payments.filter((payment) => payment.recordedByUserId === admin.id && enrollmentIds.has(payment.enrollmentId))
    return {
      fashionAdminUserId: admin.id,
      fashionAdminName: admin.name,
      batchName,
      confirmedEtb: payments.filter((payment) => payment.status === 'confirmed').reduce((sum, payment) => sum + payment.amountEtb, 0),
      reversedEtb: payments.filter((payment) => payment.status === 'reversed').reduce((sum, payment) => sum + payment.amountEtb, 0),
      paymentCount: payments.length,
    }
  })).sort((a, b) => a.fashionAdminName.localeCompare(b.fashionAdminName) || a.batchName.localeCompare(b.batchName))
}

export function getEnrollmentForStudent(data: AppData, studentId: string) {
  return data.enrollments.filter((item) => item.studentUserId === studentId)
}

export function getCertificateForEnrollment(data: AppData, enrollmentId: string) {
  return [...data.certificates].filter((item) => item.enrollmentId === enrollmentId).sort((a, b) => (b.issuedAt ?? '').localeCompare(a.issuedAt ?? ''))[0]
}

export function certificateCanBeIssued(data: AppData, enrollment: Enrollment) {
  if (enrollment.status !== 'completed') return false
  if (!data.institution.requireFullPaymentForCertificate) return true
  return getEnrollmentFinance(data, enrollment.id).outstandingEtb === 0
}

export function programFeeAssignment(enrollmentId: string, amountEtb: number): FeeAssignment {
  return { id: `fee-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`, enrollmentId, assignedAmountEtb: amountEtb, discountAmountEtb: 0, createdAt: new Date().toISOString() }
}

export function newPayment(values: Omit<Payment, 'id' | 'status'>): Payment {
  return { ...values, id: `payment-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`, status: 'confirmed' }
}

export function getMonthlySeries(data: AppData, kind: 'enrollments' | 'payments' | 'certificates', year = new Date().getFullYear()) {
  const values = Array.from({ length: 12 }, () => 0)
  if (kind === 'enrollments') {
    for (const enrollment of data.enrollments) {
      const date = new Date(enrollment.startedAt)
      if (date.getUTCFullYear() === year) values[date.getUTCMonth()] += 1
    }
  } else if (kind === 'payments') {
    for (const payment of data.payments) {
      if (payment.status !== 'confirmed') continue
      const date = new Date(payment.paidAt)
      if (date.getUTCFullYear() === year) values[date.getUTCMonth()] += payment.amountEtb
    }
  } else {
    for (const certificate of data.certificates) {
      if (certificate.status !== 'issued' || !certificate.issuedAt) continue
      const date = new Date(certificate.issuedAt)
      if (date.getUTCFullYear() === year) values[date.getUTCMonth()] += 1
    }
  }
  return values
}

export function statusLabel(status: TrainingStatus) {
  return status.replace('_', ' ')
}

export function certificateStatusLabel(status: CertificateStatus) {
  return status.charAt(0).toUpperCase() + status.slice(1)
}

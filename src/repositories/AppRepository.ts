import { STORAGE_KEY, STORAGE_VERSION } from '../constants/storage'
import { seedData } from '../data/seed'
import type { AppData } from '../types/domain'

interface StoredEnvelope {
  version: number
  data: AppData
}

export interface RepositoryResult {
  data: AppData
  recovered: boolean
}

export interface AppRepository {
  load(): RepositoryResult
  save(data: AppData): void
  reset(): AppData
}

function isAppData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false
  const data = value as Partial<AppData>
  return Array.isArray(data.users)
    && Array.isArray(data.programs)
    && Array.isArray(data.enrollments)
    && Array.isArray(data.payments)
    && Array.isArray(data.certificates)
    && Array.isArray(data.auditEvents)
    && !!data.institution
    && !!data.systemSettings
}

export class LocalStorageAppRepository implements AppRepository {
  load(): RepositoryResult {
    if (typeof window === 'undefined') return { data: structuredClone(seedData), recovered: false }
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      const data = structuredClone(seedData)
      this.save(data)
      return { data, recovered: false }
    }
    try {
      const envelope: unknown = JSON.parse(raw)
      if (typeof envelope !== 'object' || !envelope) throw new Error('Invalid storage envelope')
      const stored = envelope as Partial<StoredEnvelope>
      if (stored.version !== STORAGE_VERSION || !isAppData(stored.data)) throw new Error('Unsupported or malformed data')
      return { data: stored.data, recovered: false }
    } catch {
      const data = structuredClone(seedData)
      this.save(data)
      return { data, recovered: true }
    }
  }

  save(data: AppData): void {
    if (typeof window === 'undefined') return
    const envelope: StoredEnvelope = { version: STORAGE_VERSION, data }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(envelope))
  }

  reset(): AppData {
    const data = structuredClone(seedData)
    this.save(data)
    return data
  }
}

export const appRepository: AppRepository = new LocalStorageAppRepository()

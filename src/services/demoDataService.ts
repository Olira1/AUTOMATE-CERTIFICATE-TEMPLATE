import { appRepository, isAppData } from '../repositories/AppRepository'
import type { AppData } from '../types/domain'

export const demoDataService = {
  load() {
    return appRepository.load()
  },
  save(data: AppData) {
    appRepository.save(data)
  },
  reset() {
    return appRepository.reset()
  },
  parseSnapshot(raw: string): AppData | null {
    try {
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object') return null
      const candidate = 'data' in parsed ? (parsed as { data: unknown }).data : parsed
      return isAppData(candidate) ? candidate : null
    } catch {
      return null
    }
  },
}

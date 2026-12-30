import { appRepository } from '../repositories/AppRepository'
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
}

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { demoDataService } from '../../services/demoDataService'
import type { AppData } from '../../types/domain'

interface DemoDataContextValue {
  data: AppData
  recovered: boolean
  updateData: (next: AppData) => void
  resetData: () => void
}

const DemoDataContext = createContext<DemoDataContextValue | null>(null)

export function DemoDataProvider({ children }: { children: ReactNode }) {
  const [loaded] = useState(() => demoDataService.load())
  const [data, setData] = useState(loaded.data)
  const [recovered] = useState(loaded.recovered)

  const updateData = useCallback((next: AppData) => {
    setData(next)
    demoDataService.save(next)
  }, [])

  const resetData = useCallback(() => setData(demoDataService.reset()), [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === null) setData(demoDataService.load().data)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const value = useMemo(() => ({ data, recovered, updateData, resetData }), [data, recovered, updateData, resetData])
  return <DemoDataContext.Provider value={value}>{children}</DemoDataContext.Provider>
}

export function useDemoData() {
  const value = useContext(DemoDataContext)
  if (!value) throw new Error('useDemoData must be used inside DemoDataProvider')
  return value
}

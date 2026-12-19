import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react"

import {
  DEFAULT_SETTINGS,
  fetchStoreSettings,
  type StoreSettings,
} from "@/services/settingsService"

type StoreSettingsContextValue = {
  settings: StoreSettings
  refetch: () => void
}

const StoreSettingsContext = createContext<StoreSettingsContextValue | null>(null)

export function StoreSettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS)

  const load = useCallback(async () => {
    try {
      setSettings(await fetchStoreSettings())
    } catch {
      /* defaults remain */
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const refetch = useCallback(() => {
    void load()
  }, [load])

  const value = useMemo(() => ({ settings, refetch }), [settings, refetch])
  return (
    <StoreSettingsContext.Provider value={value}>{children}</StoreSettingsContext.Provider>
  )
}

export function useStoreSettings() {
  const ctx = useContext(StoreSettingsContext)
  if (!ctx) throw new Error("useStoreSettings must be used inside <StoreSettingsProvider>")
  return ctx
}

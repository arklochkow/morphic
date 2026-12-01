'use client'

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore
} from 'react'

import {
  CONTENT_SETTINGS_STORAGE_KEY,
  type ContentSettings,
  DEFAULT_CONTENT_SETTINGS,
  loadContentSettings,
  normalizeContentSettings,
  saveContentSettings
} from '@/lib/content/settings'

type SettingsPatch = {
  pdf?: Partial<ContentSettings['pdf']>
  videoTitle?: Partial<ContentSettings['videoTitle']>
  description?: Partial<ContentSettings['description']>
}

type ContentSettingsContextValue = {
  settings: ContentSettings
  updateSettings: (patch: SettingsPatch) => void
  resetSettings: () => void
  isSettingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
}

const ContentSettingsContext = createContext<ContentSettingsContextValue>({
  settings: DEFAULT_CONTENT_SETTINGS,
  updateSettings: () => {},
  resetSettings: () => {},
  isSettingsOpen: false,
  openSettings: () => {},
  closeSettings: () => {}
})

function readStorage(): Storage | undefined {
  if (typeof window === 'undefined') return undefined
  try {
    return window.localStorage
  } catch {
    return undefined
  }
}

// A tiny external store keeps the first client render in sync with localStorage
// without setting state from an effect, and lets every settings consumer share
// one snapshot.
let cachedSettings: ContentSettings | null = null
const listeners = new Set<() => void>()

function getSnapshot(): ContentSettings {
  if (!cachedSettings) {
    cachedSettings = loadContentSettings(readStorage())
  }
  return cachedSettings
}

function getServerSnapshot(): ContentSettings {
  return DEFAULT_CONTENT_SETTINGS
}

function emit(): void {
  for (const listener of listeners) listener()
}

function writeSettings(settings: ContentSettings): void {
  cachedSettings = normalizeContentSettings(settings)
  saveContentSettings(cachedSettings, readStorage())
  emit()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  if (typeof window === 'undefined') {
    return () => listeners.delete(listener)
  }

  const onStorage = (event: StorageEvent) => {
    if (event.key !== CONTENT_SETTINGS_STORAGE_KEY) return
    cachedSettings = loadContentSettings(readStorage())
    emit()
  }
  window.addEventListener('storage', onStorage)

  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

export function ContentSettingsProvider({
  children
}: {
  children: React.ReactNode
}) {
  const settings = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  )
  const [isSettingsOpen, setSettingsOpen] = useState(false)

  const updateSettings = useCallback((patch: SettingsPatch) => {
    const previous = getSnapshot()
    writeSettings({
      ...previous,
      ...patch,
      pdf: { ...previous.pdf, ...patch.pdf },
      videoTitle: { ...previous.videoTitle, ...patch.videoTitle },
      description: { ...previous.description, ...patch.description }
    })
  }, [])

  const resetSettings = useCallback(() => {
    writeSettings(DEFAULT_CONTENT_SETTINGS)
  }, [])

  const openSettings = useCallback(() => setSettingsOpen(true), [])
  const closeSettings = useCallback(() => setSettingsOpen(false), [])

  const value = useMemo<ContentSettingsContextValue>(
    () => ({
      settings,
      updateSettings,
      resetSettings,
      isSettingsOpen,
      openSettings,
      closeSettings
    }),
    [
      settings,
      updateSettings,
      resetSettings,
      isSettingsOpen,
      openSettings,
      closeSettings
    ]
  )

  return (
    <ContentSettingsContext.Provider value={value}>
      {children}
    </ContentSettingsContext.Provider>
  )
}

export function useContentSettings() {
  return useContext(ContentSettingsContext)
}

export { CONTENT_SETTINGS_STORAGE_KEY }

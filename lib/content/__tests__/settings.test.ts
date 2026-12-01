import { describe, expect, it } from 'vitest'

import {
  CONTENT_SETTINGS_STORAGE_KEY,
  DEFAULT_CONTENT_SETTINGS,
  loadContentSettings,
  MAX_MASTER_PROMPT_LENGTH,
  normalizeContentSettings,
  saveContentSettings
} from '@/lib/content/settings'

describe('content settings', () => {
  it('falls back to defaults for malformed input', () => {
    expect(normalizeContentSettings(null)).toEqual(DEFAULT_CONTENT_SETTINGS)
    expect(normalizeContentSettings('nope')).toEqual(DEFAULT_CONTENT_SETTINGS)
  })

  it('keeps valid values and rejects unknown option values', () => {
    const normalized = normalizeContentSettings({
      pdf: {
        enabled: false,
        pageSize: 'letter',
        orientation: 'diagonal',
        margin: 'wide',
        fontSize: 'huge',
        includeTitle: false,
        includeDate: true,
        includeResearch: false
      },
      videoTitle: {
        enabled: true,
        title: '  My card  ',
        subtitle: 'Sub',
        backgroundColor: '#AABBCC',
        textColor: 'red',
        accentColor: '#123456',
        alignment: 'center',
        titleSize: 'large',
        showBrand: false
      },
      description: {
        usePageHeadings: false,
        masterPrompt: 'Write short descriptions'
      }
    })

    expect(normalized.pdf).toEqual({
      enabled: false,
      pageSize: 'letter',
      orientation: 'portrait',
      margin: 'wide',
      fontSize: 'normal',
      includeTitle: false,
      includeDate: true,
      includeResearch: false
    })
    expect(normalized.videoTitle.title).toBe('  My card  ')
    expect(normalized.videoTitle.backgroundColor).toBe('#aabbcc')
    expect(normalized.videoTitle.textColor).toBe(
      DEFAULT_CONTENT_SETTINGS.videoTitle.textColor
    )
    expect(normalized.videoTitle.alignment).toBe('center')
    expect(normalized.description.usePageHeadings).toBe(false)
  })

  it('caps the master prompt length', () => {
    const normalized = normalizeContentSettings({
      description: { masterPrompt: 'x'.repeat(MAX_MASTER_PROMPT_LENGTH + 50) }
    })
    expect(normalized.description.masterPrompt).toHaveLength(
      MAX_MASTER_PROMPT_LENGTH
    )
  })

  it('round-trips through storage and tolerates broken JSON', () => {
    const store = new Map<string, string>()
    const storage = {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value)
      }
    }

    const settings = normalizeContentSettings({
      description: { masterPrompt: 'Custom prompt' }
    })
    saveContentSettings(settings, storage)
    expect(store.has(CONTENT_SETTINGS_STORAGE_KEY)).toBe(true)
    expect(loadContentSettings(storage)).toEqual(settings)

    store.set(CONTENT_SETTINGS_STORAGE_KEY, '{broken')
    expect(loadContentSettings(storage)).toEqual(DEFAULT_CONTENT_SETTINGS)
  })
})

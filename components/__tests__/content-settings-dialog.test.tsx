import {
  fireEvent,
  render,
  screen,
  waitFor,
  within
} from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { CONTENT_SETTINGS_STORAGE_KEY } from '@/lib/content/settings'

import { ContentSettingsDialog } from '@/components/content-settings-dialog'
import {
  ContentSettingsProvider,
  useContentSettings
} from '@/components/content-settings-provider'
import { LanguageProvider } from '@/components/language-provider'

vi.mock('@/components/content/video-title-card-preview', () => ({
  VideoTitleCardPreview: () => <div data-testid="video-title-preview" />
}))

vi.mock('@/lib/content/video-title-card', () => ({
  downloadVideoTitleCard: vi.fn()
}))

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() }
}))

function Harness() {
  const { openSettings } = useContentSettings()
  return (
    <>
      <button type="button" onClick={openSettings}>
        open-content-settings
      </button>
      <ContentSettingsDialog />
    </>
  )
}

function savedSettings() {
  const raw = window.localStorage.getItem(CONTENT_SETTINGS_STORAGE_KEY)
  return raw ? JSON.parse(raw) : null
}

describe('ContentSettingsDialog', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('opens from shared state and persists edits', async () => {
    render(
      <LanguageProvider>
        <ContentSettingsProvider>
          <Harness />
        </ContentSettingsProvider>
      </LanguageProvider>
    )

    fireEvent.click(screen.getByText('open-content-settings'))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Content settings')).toBeInTheDocument()

    const pdfSwitch = within(dialog).getByRole('switch', {
      name: 'Enable PDF export'
    })
    expect(pdfSwitch).toBeChecked()
    fireEvent.click(pdfSwitch)
    await waitFor(() => expect(pdfSwitch).not.toBeChecked())
    expect(savedSettings().pdf.enabled).toBe(false)

    fireEvent.change(
      within(dialog).getByLabelText('Master prompt for descriptions'),
      { target: { value: 'Write short video descriptions.' } }
    )
    await waitFor(() =>
      expect(savedSettings().description.masterPrompt).toBe(
        'Write short video descriptions.'
      )
    )

    expect(
      within(dialog).getByTestId('video-title-preview')
    ).toBeInTheDocument()
  })
})

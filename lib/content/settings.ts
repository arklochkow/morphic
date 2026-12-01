export const CONTENT_SETTINGS_STORAGE_KEY = 'morphic-content-settings'
export const MAX_MASTER_PROMPT_LENGTH = 4000

export type PdfPageSize = 'a4' | 'letter'
export type PdfOrientation = 'portrait' | 'landscape'
export type PdfMargin = 'compact' | 'normal' | 'wide'
export type PdfFontSize = 'small' | 'normal' | 'large'

export type PdfExportSettings = {
  enabled: boolean
  pageSize: PdfPageSize
  orientation: PdfOrientation
  margin: PdfMargin
  fontSize: PdfFontSize
  includeTitle: boolean
  includeDate: boolean
  includeResearch: boolean
}

export type VideoAlignment = 'left' | 'center' | 'right'
export type VideoTitleSize = 'small' | 'normal' | 'large'

export type VideoTitleSettings = {
  enabled: boolean
  title: string
  subtitle: string
  backgroundColor: string
  textColor: string
  accentColor: string
  alignment: VideoAlignment
  titleSize: VideoTitleSize
  showBrand: boolean
}

export type DescriptionSettings = {
  usePageHeadings: boolean
  /** Custom instructions applied when the model prepares descriptions. */
  masterPrompt: string
}

export type ContentSettings = {
  pdf: PdfExportSettings
  videoTitle: VideoTitleSettings
  description: DescriptionSettings
}

export const DEFAULT_CONTENT_SETTINGS: ContentSettings = {
  pdf: {
    enabled: true,
    pageSize: 'a4',
    orientation: 'portrait',
    margin: 'normal',
    fontSize: 'normal',
    includeTitle: true,
    includeDate: true,
    includeResearch: true
  },
  videoTitle: {
    enabled: false,
    title: 'Morphic',
    subtitle: 'AI-powered answers for your videos',
    backgroundColor: '#0f172a',
    textColor: '#f8fafc',
    accentColor: '#38bdf8',
    alignment: 'left',
    titleSize: 'normal',
    showBrand: true
  },
  description: {
    usePageHeadings: true,
    masterPrompt: ''
  }
}

const PDF_PAGE_SIZES: PdfPageSize[] = ['a4', 'letter']
const PDF_ORIENTATIONS: PdfOrientation[] = ['portrait', 'landscape']
const PDF_MARGINS: PdfMargin[] = ['compact', 'normal', 'wide']
const PDF_FONT_SIZES: PdfFontSize[] = ['small', 'normal', 'large']
const VIDEO_ALIGNMENTS: VideoAlignment[] = ['left', 'center', 'right']
const VIDEO_TITLE_SIZES: VideoTitleSize[] = ['small', 'normal', 'large']

function pick<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === 'string' &&
    (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

function text(value: unknown, fallback: string, maxLength: number): string {
  return typeof value === 'string' ? value.slice(0, maxLength) : fallback
}

function color(value: unknown, fallback: string): string {
  return typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value)
    ? value.toLowerCase()
    : fallback
}

/** Accepts anything read from storage or a request body and returns usable settings. */
export function normalizeContentSettings(value: unknown): ContentSettings {
  const root =
    typeof value === 'object' && value !== null
      ? (value as Record<string, unknown>)
      : {}
  const pdf =
    typeof root.pdf === 'object' && root.pdf !== null
      ? (root.pdf as Record<string, unknown>)
      : {}
  const videoTitle =
    typeof root.videoTitle === 'object' && root.videoTitle !== null
      ? (root.videoTitle as Record<string, unknown>)
      : {}
  const description =
    typeof root.description === 'object' && root.description !== null
      ? (root.description as Record<string, unknown>)
      : {}

  const defaults = DEFAULT_CONTENT_SETTINGS

  return {
    pdf: {
      enabled: bool(pdf.enabled, defaults.pdf.enabled),
      pageSize: pick(pdf.pageSize, PDF_PAGE_SIZES, defaults.pdf.pageSize),
      orientation: pick(
        pdf.orientation,
        PDF_ORIENTATIONS,
        defaults.pdf.orientation
      ),
      margin: pick(pdf.margin, PDF_MARGINS, defaults.pdf.margin),
      fontSize: pick(pdf.fontSize, PDF_FONT_SIZES, defaults.pdf.fontSize),
      includeTitle: bool(pdf.includeTitle, defaults.pdf.includeTitle),
      includeDate: bool(pdf.includeDate, defaults.pdf.includeDate),
      includeResearch: bool(pdf.includeResearch, defaults.pdf.includeResearch)
    },
    videoTitle: {
      enabled: bool(videoTitle.enabled, defaults.videoTitle.enabled),
      title: text(videoTitle.title, defaults.videoTitle.title, 120),
      subtitle: text(videoTitle.subtitle, defaults.videoTitle.subtitle, 160),
      backgroundColor: color(
        videoTitle.backgroundColor,
        defaults.videoTitle.backgroundColor
      ),
      textColor: color(videoTitle.textColor, defaults.videoTitle.textColor),
      accentColor: color(
        videoTitle.accentColor,
        defaults.videoTitle.accentColor
      ),
      alignment: pick(
        videoTitle.alignment,
        VIDEO_ALIGNMENTS,
        defaults.videoTitle.alignment
      ),
      titleSize: pick(
        videoTitle.titleSize,
        VIDEO_TITLE_SIZES,
        defaults.videoTitle.titleSize
      ),
      showBrand: bool(videoTitle.showBrand, defaults.videoTitle.showBrand)
    },
    description: {
      usePageHeadings: bool(
        description.usePageHeadings,
        defaults.description.usePageHeadings
      ),
      masterPrompt: text(
        description.masterPrompt,
        defaults.description.masterPrompt,
        MAX_MASTER_PROMPT_LENGTH
      )
    }
  }
}

export function loadContentSettings(
  storage?: Pick<Storage, 'getItem'>
): ContentSettings {
  if (!storage) return DEFAULT_CONTENT_SETTINGS
  try {
    const raw = storage.getItem(CONTENT_SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_CONTENT_SETTINGS
    return normalizeContentSettings(JSON.parse(raw))
  } catch {
    return DEFAULT_CONTENT_SETTINGS
  }
}

export function saveContentSettings(
  settings: ContentSettings,
  storage?: Pick<Storage, 'setItem'>
): void {
  if (!storage) return
  try {
    storage.setItem(
      CONTENT_SETTINGS_STORAGE_KEY,
      JSON.stringify(normalizeContentSettings(settings))
    )
  } catch {
    // Storage can be unavailable (private mode, quota); settings stay in memory.
  }
}

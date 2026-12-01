import type { VideoTitleSettings } from './settings'

export const VIDEO_TITLE_WIDTH = 1280
export const VIDEO_TITLE_HEIGHT = 720

const TITLE_SIZE: Record<VideoTitleSettings['titleSize'], number> = {
  small: 64,
  normal: 84,
  large: 104
}

function wrapText(
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  if (words.length === 0) return []

  const lines: string[] = []
  let current = words[0]

  for (const word of words.slice(1)) {
    const candidate = `${current} ${word}`
    if (context.measureText(candidate).width <= maxWidth) {
      current = candidate
    } else {
      lines.push(current)
      current = word
    }
  }
  lines.push(current)
  return lines
}

function drawRoundedBackground(
  context: CanvasRenderingContext2D,
  color: string
) {
  context.fillStyle = color
  context.fillRect(0, 0, VIDEO_TITLE_WIDTH, VIDEO_TITLE_HEIGHT)
}

/** Draws a 1280x720 title card. Exported for preview and PNG download. */
export function drawVideoTitleCard(
  canvas: HTMLCanvasElement,
  settings: VideoTitleSettings
): void {
  canvas.width = VIDEO_TITLE_WIDTH
  canvas.height = VIDEO_TITLE_HEIGHT

  const context = canvas.getContext('2d')
  if (!context) return

  const padding = 96
  const contentWidth = VIDEO_TITLE_WIDTH - padding * 2
  const align = settings.alignment
  const x =
    align === 'center'
      ? VIDEO_TITLE_WIDTH / 2
      : align === 'right'
        ? VIDEO_TITLE_WIDTH - padding
        : padding

  context.textAlign = align === 'center' ? 'center' : align
  context.textBaseline = 'alphabetic'

  drawRoundedBackground(context, settings.backgroundColor)

  // Soft accent glow keeps the card from looking flat without relying on images.
  const glow = context.createRadialGradient(
    align === 'right' ? VIDEO_TITLE_WIDTH - padding : padding,
    140,
    0,
    align === 'right' ? VIDEO_TITLE_WIDTH - padding : padding,
    140,
    560
  )
  glow.addColorStop(0, `${settings.accentColor}55`)
  glow.addColorStop(1, `${settings.accentColor}00`)
  context.fillStyle = glow
  context.fillRect(0, 0, VIDEO_TITLE_WIDTH, VIDEO_TITLE_HEIGHT)

  // Accent rule.
  context.fillStyle = settings.accentColor
  context.fillRect(
    align === 'center' ? VIDEO_TITLE_WIDTH / 2 - 48 : x,
    132,
    96,
    6
  )

  const titleSize = TITLE_SIZE[settings.titleSize]
  context.fillStyle = settings.textColor
  context.font = `650 ${titleSize}px ui-sans-serif, system-ui, "Segoe UI", sans-serif`
  const titleLines = wrapText(
    context,
    settings.title.trim() || 'Morphic',
    contentWidth
  ).slice(0, 3)

  let y = 226
  for (const line of titleLines) {
    context.fillText(line, x, y)
    y += Math.round(titleSize * 1.18)
  }

  const subtitle = wrapText(
    context,
    settings.subtitle.trim(),
    contentWidth
  ).slice(0, 2)

  if (subtitle.length > 0) {
    context.globalAlpha = 0.82
    context.font = '400 32px ui-sans-serif, system-ui, "Segoe UI", sans-serif'
    y += 18
    for (const line of subtitle) {
      context.fillText(line, x, y)
      y += 44
    }
    context.globalAlpha = 1
  }

  if (settings.showBrand) {
    context.fillStyle = settings.accentColor
    context.font = '600 24px ui-sans-serif, system-ui, "Segoe UI", sans-serif'
    context.fillText('MORPHIC', x, VIDEO_TITLE_HEIGHT - 76)
  }
}

export function downloadVideoTitleCard(settings: VideoTitleSettings): void {
  if (typeof document === 'undefined') return

  const canvas = document.createElement('canvas')
  drawVideoTitleCard(canvas, settings)
  const link = document.createElement('a')
  link.download = 'morphic-video-title.png'
  link.href = canvas.toDataURL('image/png')
  link.click()
}

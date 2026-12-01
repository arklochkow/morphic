import type { PdfExportSettings } from './settings'

export type PdfExportMeta = {
  title: string
  date: string
}

const PAGE_SIZE: Record<PdfExportSettings['pageSize'], string> = {
  a4: 'A4',
  letter: 'Letter'
}

const MARGIN: Record<PdfExportSettings['margin'], string> = {
  compact: '10mm',
  normal: '16mm',
  wide: '24mm'
}

const FONT_SIZE: Record<PdfExportSettings['fontSize'], string> = {
  small: '12px',
  normal: '14px',
  large: '16px'
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/**
 * Builds a standalone printable document. Kept pure so page geometry and the
 * optional header can be covered by tests without a browser.
 */
export function buildPrintDocument({
  settings,
  meta,
  contentHtml,
  stylesHtml = '',
  baseHref = ''
}: {
  settings: PdfExportSettings
  meta: PdfExportMeta
  contentHtml: string
  stylesHtml?: string
  baseHref?: string
}): string {
  const page = PAGE_SIZE[settings.pageSize]
  const margin = MARGIN[settings.margin]
  const fontSize = FONT_SIZE[settings.fontSize]
  const orientation = settings.orientation

  const headerParts: string[] = []
  if (settings.includeTitle) {
    headerParts.push(
      `<h1 class="print-title">${escapeHtml(meta.title || 'Morphic')}</h1>`
    )
  }
  if (settings.includeDate) {
    headerParts.push(`<p class="print-date">${escapeHtml(meta.date)}</p>`)
  }
  const header =
    headerParts.length > 0
      ? `<header class="print-header">${headerParts.join('')}</header>`
      : ''

  return `<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${baseHref ? `<base href="${escapeHtml(baseHref)}" />` : ''}
<title>${escapeHtml(meta.title || 'Morphic')}</title>
${stylesHtml}
<style>
  @page {
    size: ${page} ${orientation};
    margin: ${margin};
  }
  html, body {
    position: static !important;
    overflow: visible !important;
    width: auto !important;
    height: auto !important;
    min-height: 0 !important;
    margin: 0 !important;
    padding: 0 !important;
    background: #ffffff !important;
    color: #111827 !important;
    font-size: ${fontSize};
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  body {
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    line-height: 1.55;
  }
  button, input, textarea, select, [role="button"], [data-print-exclude] {
    display: none !important;
  }
  .print-header {
    margin-bottom: 18px;
    padding-bottom: 12px;
    border-bottom: 1px solid #d1d5db;
  }
  .print-title {
    margin: 0;
    font-size: 1.7em;
    line-height: 1.2;
    font-weight: 650;
  }
  .print-date {
    margin: 6px 0 0;
    color: #6b7280;
    font-size: 0.85em;
  }
  .print-content {
    max-width: 100%;
  }
  .print-content img, .print-content video, .print-content canvas {
    max-width: 100% !important;
    height: auto !important;
  }
  .print-content pre {
    white-space: pre-wrap;
    word-break: break-word;
    border: 1px solid #e5e7eb;
    border-radius: 6px;
    padding: 8px 10px;
  }
  .print-content code {
    word-break: break-word;
  }
  .print-content table {
    width: 100%;
    border-collapse: collapse;
  }
  .print-content th, .print-content td {
    border: 1px solid #e5e7eb;
    padding: 4px 6px;
  }
  .print-content a {
    color: #1d4ed8;
    text-decoration: underline;
  }
  .print-content .chat-section {
    break-inside: auto;
    page-break-inside: auto;
  }
  .print-content h1, .print-content h2, .print-content h3, .print-content h4 {
    break-after: avoid;
    page-break-after: avoid;
  }
  /* The app pins the shell to the viewport; undo that for paper. */
  .print-content [class*="sticky"], .print-content [class*="fixed"] {
    position: static !important;
  }
</style>
</head>
<body>
<main class="print-root">
${header}
<div class="print-content">${contentHtml}</div>
</main>
</body>
</html>`
}

function collectStyleTags(): string {
  return Array.from(document.querySelectorAll('link[rel="stylesheet"], style'))
    .map(node => node.outerHTML)
    .join('\n')
}

function prepareContent(settings: PdfExportSettings): string | null {
  const source = document.getElementById('chat-print-content')
  if (!source) return null

  const clone = source.cloneNode(true) as HTMLElement
  clone
    .querySelectorAll('button, input, textarea, select, [role="button"]')
    .forEach(node => node.remove())

  // The latest section carries a viewport-sized inline min-height for the
  // scrolling chat; on paper it would leave a blank page.
  clone
    .querySelectorAll<HTMLElement>('.chat-section')
    .forEach(node => node.style.removeProperty('min-height'))

  if (!settings.includeResearch) {
    clone
      .querySelectorAll('[data-print-block="research"]')
      .forEach(node => node.remove())
  }

  return clone.innerHTML
}

export function formatPdfDate(date = new Date(), locale = 'ru-RU'): string {
  return date.toLocaleString(locale, {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

/**
 * Prints the rendered conversation in an isolated iframe so the app shell,
 * sidebar, and input never reach the paper.
 */
export async function exportChatToPdf(
  settings: PdfExportSettings,
  meta: PdfExportMeta
): Promise<boolean> {
  if (typeof document === 'undefined') return false

  const contentHtml = prepareContent(settings)
  if (!contentHtml) return false

  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  iframe.style.visibility = 'hidden'
  document.body.appendChild(iframe)

  const doc = iframe.contentDocument
  if (!doc) {
    iframe.remove()
    return false
  }

  doc.open()
  doc.write(
    buildPrintDocument({
      settings,
      meta,
      contentHtml,
      stylesHtml: collectStyleTags(),
      baseHref: `${window.location.origin}/`
    })
  )
  doc.close()

  const images = Array.from(doc.images)
  await Promise.all(
    images.map(image =>
      image.complete
        ? Promise.resolve()
        : new Promise<void>(resolve => {
            image.onload = () => resolve()
            image.onerror = () => resolve()
          })
    )
  )

  // Give the browser one frame to lay the cloned markup out.
  await new Promise(resolve => requestAnimationFrame(() => resolve(undefined)))

  const cleanup = () => {
    if (iframe.isConnected) iframe.remove()
  }
  iframe.contentWindow?.addEventListener('afterprint', cleanup)
  window.setTimeout(cleanup, 60_000)

  iframe.contentWindow?.focus()
  iframe.contentWindow?.print()
  return true
}

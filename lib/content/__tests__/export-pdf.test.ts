import { describe, expect, it } from 'vitest'

import { buildPrintDocument } from '@/lib/content/export-pdf'
import { DEFAULT_CONTENT_SETTINGS } from '@/lib/content/settings'

describe('buildPrintDocument', () => {
  const meta = { title: 'A & B <report>', date: '01.12.2026, 10:00' }

  it('applies page geometry from settings', () => {
    const html = buildPrintDocument({
      settings: {
        ...DEFAULT_CONTENT_SETTINGS.pdf,
        pageSize: 'letter',
        orientation: 'landscape',
        margin: 'wide',
        fontSize: 'large'
      },
      meta,
      contentHtml: '<p>Body</p>'
    })

    expect(html).toContain('size: Letter landscape;')
    expect(html).toContain('margin: 24mm;')
    expect(html).toContain('font-size: 16px;')
    expect(html).toContain('<p>Body</p>')
  })

  it('escapes the header and includes it only when enabled', () => {
    const html = buildPrintDocument({
      settings: DEFAULT_CONTENT_SETTINGS.pdf,
      meta,
      contentHtml: ''
    })
    expect(html).toContain('A &amp; B &lt;report&gt;')
    expect(html).toContain('01.12.2026, 10:00')

    const withoutHeader = buildPrintDocument({
      settings: {
        ...DEFAULT_CONTENT_SETTINGS.pdf,
        includeTitle: false,
        includeDate: false
      },
      meta,
      contentHtml: ''
    })
    expect(withoutHeader).not.toContain('<header class="print-header">')
    expect(withoutHeader).not.toContain('01.12.2026, 10:00')
  })

  it('carries app styles into the print document', () => {
    const html = buildPrintDocument({
      settings: DEFAULT_CONTENT_SETTINGS.pdf,
      meta,
      contentHtml: '',
      stylesHtml: '<style>.app{}</style>'
    })
    expect(html).toContain('<style>.app{}</style>')
  })
})

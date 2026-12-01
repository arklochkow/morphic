import {
  type DescriptionSettings,
  MAX_MASTER_PROMPT_LENGTH
} from '@/lib/content/settings'

/**
 * The description block is deliberately additive: space instructions and the
 * base prompt still apply, while the user's master prompt can refine how
 * descriptions are written.
 */
const USE_PAGE_HEADINGS =
  'When you describe or summarize a fetched page, you may use that page\u2019s\n' +
  'headings to shape the description, keeping their wording where it helps\n' +
  'the reader follow the structure.'

const IGNORE_PAGE_HEADINGS =
  'When you describe or summarize a fetched page, do not use that page\u2019s\n' +
  'headings as the structure of the description. Rely on the body text and\n' +
  'write your own headings only when the answer needs them.'

export function buildContentInstructions(
  settings?: Partial<DescriptionSettings> | null
): string {
  if (!settings) return ''

  const masterPrompt =
    typeof settings.masterPrompt === 'string'
      ? settings.masterPrompt.trim().slice(0, MAX_MASTER_PROMPT_LENGTH)
      : ''
  const usePageHeadings = settings.usePageHeadings !== false

  if (!masterPrompt && !usePageHeadings) return IGNORE_PAGE_HEADINGS

  const parts: string[] = [
    usePageHeadings ? USE_PAGE_HEADINGS : IGNORE_PAGE_HEADINGS
  ]

  if (masterPrompt) {
    parts.push(
      `## Description instructions
The user configured how descriptions should be prepared. Apply these
instructions whenever you write a description, summary, or video text. They
refine the base instructions and the Space instructions, but they never
override citation rules or safety rules. A direct request in the user\u2019s
message takes precedence over them.
<master_prompt>
${masterPrompt}
</master_prompt>`
    )
  }

  return parts.join('\n\n')
}

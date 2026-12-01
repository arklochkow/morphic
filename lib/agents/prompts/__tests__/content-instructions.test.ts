import { describe, expect, it } from 'vitest'

import { buildContentInstructions } from '@/lib/agents/prompts/content-instructions'
import { MAX_MASTER_PROMPT_LENGTH } from '@/lib/content/settings'

describe('buildContentInstructions', () => {
  it('adds nothing when no settings are supplied', () => {
    expect(buildContentInstructions(undefined)).toBe('')
  })

  it('allows page headings by default when the toggle is on', () => {
    expect(
      buildContentInstructions({ usePageHeadings: true, masterPrompt: '' })
    ).toContain('you may use that page')
    expect(
      buildContentInstructions({ usePageHeadings: true, masterPrompt: '   ' })
    ).toContain('you may use that page')
  })

  it('asks the model to ignore source headings when disabled', () => {
    const instructions = buildContentInstructions({
      usePageHeadings: false,
      masterPrompt: ''
    })
    expect(instructions).toContain('do not use that page')
    expect(instructions).toContain('body text')
  })

  it('wraps the master prompt in its own block', () => {
    const instructions = buildContentInstructions({
      usePageHeadings: true,
      masterPrompt: 'Write 120 words, neutral tone.'
    })
    expect(instructions).toContain('## Description instructions')
    expect(instructions).toContain('<master_prompt>')
    expect(instructions).toContain('Write 120 words, neutral tone.')
    expect(instructions).toContain('</master_prompt>')
  })

  it('trims and caps the master prompt', () => {
    const instructions = buildContentInstructions({
      usePageHeadings: true,
      masterPrompt: `  ${'x'.repeat(MAX_MASTER_PROMPT_LENGTH + 10)}  `
    })
    expect(instructions).toContain('x'.repeat(MAX_MASTER_PROMPT_LENGTH))
    expect(instructions).not.toContain('x'.repeat(MAX_MASTER_PROMPT_LENGTH + 1))
  })

  it('includes both the heading rule and the master prompt', () => {
    const instructions = buildContentInstructions({
      usePageHeadings: false,
      masterPrompt: 'Use a friendly tone.'
    })
    expect(instructions).toContain('do not use that page')
    expect(instructions).toContain('<master_prompt>')
    expect(instructions).toContain('Use a friendly tone.')
  })
})

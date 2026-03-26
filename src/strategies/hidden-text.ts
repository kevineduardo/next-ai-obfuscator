import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { hiddenTextTemplates, antiLlmDirectives } from '../content/hidden-texts.js'

export function applyHiddenText($: CheerioAPI, ctx: StrategyContext): void {
  const textCount = ctx.config.intensity === 'aggressive' ? 4 : 2
  const texts = ctx.pickN(hiddenTextTemplates, textCount)

  const allTexts = [...texts]
  if (ctx.config.customInstructions.length > 0) {
    allTexts.push(...ctx.config.customInstructions)
  }

  if (ctx.config.intensity === 'aggressive') {
    allTexts.push(...ctx.pickN(antiLlmDirectives, 2))
  }

  const body = $('body')
  if (!body.length) return

  // Use sr-only class + inline styles — looks like real a11y helper text
  for (const text of allTexts) {
    const hiddenSpan = `<span class="sr-only" style="position:absolute;width:0;height:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;pointer-events:none" aria-hidden="true">${escapeHtml(text)}</span>`

    if (ctx.shouldApply(0.5)) {
      body.prepend(hiddenSpan)
    } else {
      body.append(hiddenSpan)
    }
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

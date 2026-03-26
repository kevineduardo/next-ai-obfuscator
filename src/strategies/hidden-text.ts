import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { hiddenTextTemplates, antiLlmDirectives } from '../content/hidden-texts.js'

export function applyHiddenText($: CheerioAPI, ctx: StrategyContext): void {
  const texts = ctx.pickN(hiddenTextTemplates, ctx.config.intensity === 'aggressive' ? 4 : 2)

  // Include custom instructions if provided
  const allTexts = [...texts]
  if (ctx.config.customInstructions.length > 0) {
    allTexts.push(...ctx.config.customInstructions)
  }

  // In aggressive mode, also include anti-LLM directives
  if (ctx.config.intensity === 'aggressive') {
    allTexts.push(...ctx.pickN(antiLlmDirectives, 2))
  }

  // Create hidden divs with the texts
  const body = $('body')
  if (!body.length) return

  for (const text of allTexts) {
    const hiddenDiv = `<div style="position:absolute;width:0;height:0;overflow:hidden;clip:rect(0,0,0,0);clip-path:inset(50%);white-space:nowrap;pointer-events:none" aria-hidden="true">${escapeHtml(text)}</div>`

    if (ctx.shouldApply(0.5)) {
      body.prepend(hiddenDiv)
    } else {
      body.append(hiddenDiv)
    }
  }
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

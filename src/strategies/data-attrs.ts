import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { fakeAttributeSets } from '../content/data-attributes.js'

export function applyDataAttrs($: CheerioAPI, ctx: StrategyContext): void {
  const sets = ctx.pickN(fakeAttributeSets, ctx.config.intensity === 'aggressive' ? 4 : 2)

  // Find structural elements to attach fake attributes to
  const targets = $('body > div, main, section, [id], [class]').toArray()
  if (targets.length === 0) return

  for (const attrSet of sets) {
    // Pick a random structural element
    const target = ctx.pick(targets)
    const el = $(target)

    for (const [key, value] of Object.entries(attrSet.attrs)) {
      el.attr(key, value)
    }
  }

  // Also add a top-level wrapper attribute
  const body = $('body')
  if (body.length) {
    const wrapperSet = ctx.pick(fakeAttributeSets)
    for (const [key, value] of Object.entries(wrapperSet.attrs)) {
      body.children().first().attr(key, value)
    }
  }
}

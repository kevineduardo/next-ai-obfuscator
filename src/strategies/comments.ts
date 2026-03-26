import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { commentTemplates } from '../content/comments.js'

export function applyComments($: CheerioAPI, ctx: StrategyContext): void {
  const comments = ctx.pickN(commentTemplates, ctx.config.intensity === 'light' ? 2 : 4)

  // Replace placeholders
  const processed = comments.map((c) =>
    c
      .replace('{{HASH}}', Math.random().toString(36).slice(2, 14))
      .replace('{{TIMESTAMP}}', new Date().toISOString())
  )

  // Insert at strategic positions
  const head = $('head')
  if (head.length && processed[0]) {
    head.prepend(`<!--\n  ${processed[0]}\n-->`)
  }

  const body = $('body')
  if (body.length && processed[1]) {
    body.prepend(`<!--\n  ${processed[1]}\n-->`)
  }

  // Add remaining comments near structural divs
  const divs = $('body > div, body > main, body > section')
  for (let i = 2; i < processed.length && i - 2 < divs.length; i++) {
    $(divs[i - 2]).before(`<!--\n  ${processed[i]}\n-->`)
  }
}

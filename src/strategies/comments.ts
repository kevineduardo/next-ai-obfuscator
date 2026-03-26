import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { commentTemplates } from '../content/comments.js'

export function applyComments($: CheerioAPI, ctx: StrategyContext): void {
  const count = ctx.config.intensity === 'light' ? 3 : 6
  const comments = ctx.pickN(commentTemplates, count)

  // Scatter short comments throughout the document like real dev notes
  const head = $('head')
  const body = $('body')

  // First 2 in <head>
  if (head.length) {
    for (let i = 0; i < Math.min(2, comments.length); i++) {
      head.append(`<!-- ${comments[i]} -->`)
    }
  }

  // Rest scattered in <body> near structural elements
  const targets = $('body > div, main, section, header, footer, nav').toArray()
  for (let i = 2; i < comments.length; i++) {
    if (targets.length > 0) {
      const target = ctx.pick(targets)
      $(target).before(`<!-- ${comments[i]} -->`)
    } else if (body.length) {
      body.prepend(`<!-- ${comments[i]} -->`)
    }
  }
}

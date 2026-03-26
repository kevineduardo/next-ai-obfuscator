import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { decoyScriptTemplates } from '../content/scripts.js'

const scriptTypes = [
  'application/json',
  'text/template',
  'text/x-handlebars-template',
  'text/html',
  'text/x-jsrender',
  'text/x-template',
]

export function applyDecoyScripts($: CheerioAPI, ctx: StrategyContext): void {
  const scripts = ctx.pickN(decoyScriptTemplates, 2)

  const body = $('body')
  if (!body.length) return

  for (const script of scripts) {
    const type = ctx.pick(scriptTypes)
    body.append(`<script type="${type}">\n${script}\n</script>`)
  }
}

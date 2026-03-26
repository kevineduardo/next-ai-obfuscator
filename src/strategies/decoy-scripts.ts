import type { CheerioAPI } from 'cheerio'
import type { StrategyContext } from '../types.js'
import { decoyScriptTemplates } from '../content/scripts.js'

export function applyDecoyScripts($: CheerioAPI, ctx: StrategyContext): void {
  const scripts = ctx.pickN(decoyScriptTemplates, 2)

  const body = $('body')
  if (!body.length) return

  // Scripts are now JSON config blobs — application/json is the correct type
  for (const script of scripts) {
    body.append(`<script type="application/json" data-config>${script}</script>`)
  }
}

import * as cheerio from 'cheerio'
import type { ResolvedConfig, StrategyContext } from './types.js'
import { createSeededRandom } from './utils/random.js'
import { applyStrategies } from './strategies/index.js'

export function processHtml(html: string, config: ResolvedConfig): string {
  const $ = cheerio.load(html)

  // Skip if no <body> (not a full HTML document)
  if (!$('body').length) {
    return html
  }

  const rng = createSeededRandom(config.seed)

  const ctx: StrategyContext = {
    config,
    pick: rng.pick.bind(rng),
    pickN: rng.pickN.bind(rng),
    shouldApply: rng.shouldApply.bind(rng),
  }

  applyStrategies($, config.strategies, ctx)

  return $.html()
}

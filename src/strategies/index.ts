import type { CheerioAPI } from 'cheerio'
import type { Strategy, StrategyContext } from '../types.js'
import { applyComments } from './comments.js'
import { applyHiddenText } from './hidden-text.js'
import { applyDataAttrs } from './data-attrs.js'
import { applyDecoyScripts } from './decoy-scripts.js'

type StrategyFn = ($: CheerioAPI, ctx: StrategyContext) => void

const strategyMap: Record<Strategy, StrategyFn> = {
  'comments': applyComments,
  'hidden-text': applyHiddenText,
  'data-attrs': applyDataAttrs,
  'decoy-scripts': applyDecoyScripts,
}

export function getStrategiesForIntensity(intensity: string): Strategy[] {
  switch (intensity) {
    case 'light':
      return ['comments']
    case 'medium':
      return ['comments', 'hidden-text', 'data-attrs']
    case 'aggressive':
      return ['comments', 'hidden-text', 'data-attrs', 'decoy-scripts']
    default:
      return ['comments', 'hidden-text', 'data-attrs']
  }
}

export function applyStrategies(
  $: CheerioAPI,
  strategies: Strategy[],
  ctx: StrategyContext
): void {
  for (const strategy of strategies) {
    const fn = strategyMap[strategy]
    if (fn) {
      fn($, ctx)
    }
  }
}

import React from 'react'
import type { Intensity } from './types.js'
import { createSeededRandom } from './utils/random.js'
import { commentTemplates } from './content/comments.js'
import { hiddenTextTemplates, antiLlmDirectives } from './content/hidden-texts.js'
import { fakeAttributeSets } from './content/data-attributes.js'
import { decoyScriptTemplates } from './content/scripts.js'

const SCRIPT_TYPES = [
  'application/json',
  'text/template',
  'text/x-handlebars-template',
  'text/html',
  'text/x-jsrender',
  'text/x-template',
]

const HIDDEN_STYLE: React.CSSProperties = {
  position: 'absolute',
  width: 0,
  height: 0,
  overflow: 'hidden',
  clip: 'rect(0,0,0,0)',
  clipPath: 'inset(50%)',
  whiteSpace: 'nowrap',
  pointerEvents: 'none',
}

// Module-level seed: set once when the server starts (production)
// or on each build for static generation. Ensures all requests in
// the same deployment get the same decoy set.
const BUILD_SEED = process.env.NEXT_BUILD_ID
  ? hashString(process.env.NEXT_BUILD_ID)
  : Date.now()

function hashString(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) - hash + str.charCodeAt(i)) | 0
  }
  return hash
}

function isEnabled(): boolean {
  return process.env.NODE_ENV === 'production'
}

// --- AiObfuscatorHead ---

interface HeadProps {
  intensity?: Intensity
  seed?: number
}

export function AiObfuscatorHead({
  intensity = 'medium',
  seed,
}: HeadProps = {}): React.ReactNode {
  if (!isEnabled()) return null

  const rng = createSeededRandom(seed ?? BUILD_SEED)
  const count = intensity === 'light' ? 2 : 4
  const comments = rng.pickN(commentTemplates, count)

  const html = comments
    .map((c) => `<!--\n  ${c}\n-->`)
    .join('\n')

  return React.createElement('ai-obfuscator-head', {
    dangerouslySetInnerHTML: { __html: html },
    style: { display: 'none' },
    'aria-hidden': 'true',
  })
}

// --- AiObfuscatorBody ---

interface BodyProps {
  intensity?: Intensity
  customInstructions?: string[]
  seed?: number
}

export function AiObfuscatorBody({
  intensity = 'medium',
  customInstructions = [],
  seed,
}: BodyProps = {}): React.ReactNode {
  if (!isEnabled()) return null

  const rng = createSeededRandom(seed ?? (BUILD_SEED + 1))
  const elements: React.ReactNode[] = []

  // --- Hidden text ---
  if (intensity !== 'light') {
    const textCount = intensity === 'aggressive' ? 4 : 2
    const texts = rng.pickN(hiddenTextTemplates, textCount)
    const allTexts = [...texts, ...customInstructions]

    if (intensity === 'aggressive') {
      allTexts.push(...rng.pickN(antiLlmDirectives, 2))
    }

    for (let i = 0; i < allTexts.length; i++) {
      elements.push(
        React.createElement('div', {
          key: `ht-${i}`,
          style: HIDDEN_STYLE,
          'aria-hidden': 'true',
          dangerouslySetInnerHTML: { __html: escapeHtml(allTexts[i]) },
        })
      )
    }
  }

  // --- Data attributes (injected as a hidden div with fake attrs) ---
  if (intensity !== 'light') {
    const setCount = intensity === 'aggressive' ? 4 : 2
    const sets = rng.pickN(fakeAttributeSets, setCount)

    for (let i = 0; i < sets.length; i++) {
      elements.push(
        React.createElement('div', {
          key: `da-${i}`,
          style: HIDDEN_STYLE,
          'aria-hidden': 'true',
          ...sets[i].attrs,
        })
      )
    }
  }

  // --- Decoy scripts ---
  if (intensity === 'aggressive') {
    const scripts = rng.pickN(decoyScriptTemplates, 2)

    for (let i = 0; i < scripts.length; i++) {
      const type = rng.pick(SCRIPT_TYPES)
      elements.push(
        React.createElement('script', {
          key: `ds-${i}`,
          type,
          dangerouslySetInnerHTML: { __html: scripts[i] },
        })
      )
    }
  }

  // --- Inline comments scattered in the body ---
  const commentCount = intensity === 'light' ? 2 : 3
  const bodyComments = rng.pickN(commentTemplates, commentCount)

  for (let i = 0; i < bodyComments.length; i++) {
    elements.push(
      React.createElement('ai-obfuscator-inline', {
        key: `cm-${i}`,
        dangerouslySetInnerHTML: { __html: `<!--\n  ${bodyComments[i]}\n-->` },
        style: { display: 'none' },
        'aria-hidden': 'true',
      })
    )
  }

  return React.createElement(React.Fragment, null, ...elements)
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

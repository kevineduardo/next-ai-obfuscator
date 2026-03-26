import React from 'react'
import type { Intensity } from './types.js'
import { createSeededRandom } from './utils/random.js'
import { commentTemplates } from './content/comments.js'
import { hiddenTextTemplates, antiLlmDirectives } from './content/hidden-texts.js'
import { fakeAttributeSets } from './content/data-attributes.js'
import { decoyScriptTemplates } from './content/scripts.js'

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
  const count = intensity === 'light' ? 3 : 6
  const comments = rng.pickN(commentTemplates, count)

  // Inject comments as individual fragments — looks like real dev comments
  const html = comments
    .map((c) => `<!-- ${c} -->`)
    .join('\n')

  return React.createElement('span', {
    dangerouslySetInnerHTML: { __html: html },
    style: { display: 'none' },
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

  // --- Hidden text (looks like sr-only / a11y helper text) ---
  if (intensity !== 'light') {
    const textCount = intensity === 'aggressive' ? 4 : 2
    const texts = rng.pickN(hiddenTextTemplates, textCount)
    const allTexts = [...texts, ...customInstructions]

    if (intensity === 'aggressive') {
      allTexts.push(...rng.pickN(antiLlmDirectives, 2))
    }

    for (let i = 0; i < allTexts.length; i++) {
      elements.push(
        React.createElement('span', {
          key: `sr-${i}`,
          className: 'sr-only',
          style: HIDDEN_STYLE,
          'aria-hidden': 'true',
          dangerouslySetInnerHTML: { __html: escapeHtml(allTexts[i]) },
        })
      )
    }
  }

  // --- Data attributes on hidden divs (looks like UI library internals) ---
  if (intensity !== 'light') {
    const setCount = intensity === 'aggressive' ? 3 : 1
    const sets = rng.pickN(fakeAttributeSets, setCount)

    for (let i = 0; i < sets.length; i++) {
      elements.push(
        React.createElement('div', {
          key: `ui-${i}`,
          style: HIDDEN_STYLE,
          'aria-hidden': 'true',
          ...sets[i].attrs,
        })
      )
    }
  }

  // --- Config scripts (application/json with realistic config data) ---
  if (intensity === 'aggressive') {
    const scripts = rng.pickN(decoyScriptTemplates, 2)

    for (let i = 0; i < scripts.length; i++) {
      elements.push(
        React.createElement('script', {
          key: `cfg-${i}`,
          type: 'application/json',
          'data-config': '',
          dangerouslySetInnerHTML: { __html: scripts[i] },
        })
      )
    }
  }

  // --- Inline comments scattered (look like real dev TODOs/FIXMEs) ---
  const commentCount = intensity === 'light' ? 3 : 5
  const bodyComments = rng.pickN(commentTemplates, commentCount)

  for (let i = 0; i < bodyComments.length; i++) {
    elements.push(
      React.createElement('span', {
        key: `c-${i}`,
        dangerouslySetInnerHTML: { __html: `<!-- ${bodyComments[i]} -->` },
        style: { display: 'contents' },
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

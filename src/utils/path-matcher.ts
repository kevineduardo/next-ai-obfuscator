import picomatch from 'picomatch'

/**
 * Checks if a file path matches any of the target glob patterns.
 * Converts HTML file paths to URL-like paths for matching.
 */
export function matchesTargets(filePath: string, targets: string[]): boolean {
  if (targets.length === 0 || targets.includes('*')) {
    return true
  }

  // Normalize the file path to a URL-like path
  // e.g., "pages/slots/index.html" -> "/slots"
  //        "slots/game.html" -> "/slots/game"
  const normalized = '/' + filePath
    .replace(/\\/g, '/')
    .replace(/^pages\//, '')
    .replace(/^app\//, '')
    .replace(/\/index\.html$/, '')
    .replace(/\.html$/, '')

  const isMatch = picomatch(targets, { bash: true })
  return isMatch(normalized)
}

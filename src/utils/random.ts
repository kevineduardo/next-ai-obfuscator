/**
 * Simple seeded PRNG (mulberry32) for deterministic per-build rotation.
 */
export function createSeededRandom(seed: number) {
  let state = seed | 0

  function next(): number {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }

  return {
    /** Returns a random float in [0, 1) */
    random: next,

    /** Pick one random item from an array */
    pick<T>(items: T[]): T {
      return items[Math.floor(next() * items.length)]
    },

    /** Pick n unique random items from an array */
    pickN<T>(items: T[], n: number): T[] {
      const copy = [...items]
      const result: T[] = []
      const count = Math.min(n, copy.length)
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(next() * copy.length)
        result.push(copy.splice(idx, 1)[0])
      }
      return result
    },

    /** Returns true with the given probability (0-1) */
    shouldApply(probability: number): boolean {
      return next() < probability
    },
  }
}

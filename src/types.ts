export type Intensity = 'light' | 'medium' | 'aggressive'

export type Strategy = 'comments' | 'hidden-text' | 'data-attrs' | 'decoy-scripts'

export interface AiObfuscatorConfig {
  enabled?: boolean
  intensity?: Intensity
  targets?: string[]
  strategies?: Strategy[]
  rotateOnBuild?: boolean
  customInstructions?: string[]
}

export interface ResolvedConfig {
  enabled: boolean
  intensity: Intensity
  targets: string[]
  strategies: Strategy[]
  rotateOnBuild: boolean
  customInstructions: string[]
  seed: number
}

export interface StrategyContext {
  config: ResolvedConfig
  pick: <T>(items: T[]) => T
  pickN: <T>(items: T[], n: number) => T[]
  shouldApply: (probability: number) => boolean
}

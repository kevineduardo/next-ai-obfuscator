import type { AiObfuscatorConfig, ResolvedConfig } from './types.js'
import { AiObfuscatorPlugin } from './plugin.js'
import { getStrategiesForIntensity } from './strategies/index.js'

export type { AiObfuscatorConfig, Intensity, Strategy } from './types.js'

function resolveConfig(config: AiObfuscatorConfig): ResolvedConfig {
  const intensity = config.intensity ?? 'medium'
  const strategies = config.strategies ?? getStrategiesForIntensity(intensity)
  const rotateOnBuild = config.rotateOnBuild ?? true

  return {
    enabled: config.enabled ?? process.env.NODE_ENV === 'production',
    intensity,
    targets: config.targets ?? ['*'],
    strategies,
    rotateOnBuild,
    customInstructions: config.customInstructions ?? [],
    seed: rotateOnBuild ? Date.now() : 42,
  }
}

/**
 * Wraps a Next.js config to inject AI-confusing decoy content into production HTML output.
 *
 * @example
 * ```ts
 * import { withAiObfuscator } from 'next-ai-obfuscator'
 *
 * export default withAiObfuscator({
 *   intensity: 'medium',
 *   targets: ['/slots/**'],
 * })({
 *   // your normal next.config options
 * })
 * ```
 */
export function withAiObfuscator(obfuscatorConfig: AiObfuscatorConfig = {}) {
  const resolved = resolveConfig(obfuscatorConfig)

  return (nextConfig: Record<string, unknown> = {}): Record<string, unknown> => {
    if (!resolved.enabled) {
      return nextConfig
    }

    const originalWebpack = nextConfig.webpack as
      | ((config: Record<string, unknown>, options: unknown) => Record<string, unknown>)
      | undefined

    return {
      ...nextConfig,
      webpack(config: Record<string, unknown>, options: unknown) {
        const webpackConfig = originalWebpack
          ? originalWebpack(config, options)
          : config

        const plugins = (webpackConfig.plugins as unknown[]) ?? []
        plugins.push(new AiObfuscatorPlugin(resolved))
        webpackConfig.plugins = plugins

        return webpackConfig
      },
    }
  }
}

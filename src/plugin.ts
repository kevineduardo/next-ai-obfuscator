import type { Compiler } from 'webpack'
import * as fs from 'fs'
import * as path from 'path'
import type { ResolvedConfig } from './types.js'
import { matchesTargets } from './utils/path-matcher.js'
import { processHtml } from './processor.js'

export class AiObfuscatorPlugin {
  private config: ResolvedConfig

  constructor(config: ResolvedConfig) {
    this.config = config
  }

  apply(compiler: Compiler): void {
    compiler.hooks.afterEmit.tapAsync(
      'AiObfuscatorPlugin',
      (_compilation, callback) => {
        const outputPath = compiler.outputPath

        try {
          this.processDirectory(outputPath)
          console.log('[next-ai-obfuscator] Decoy content injected successfully')
        } catch (err) {
          console.error('[next-ai-obfuscator] Error processing HTML files:', err)
        }

        callback()
      }
    )
  }

  private processDirectory(dir: string): void {
    // Process .next/server directory for SSG pages
    const serverDir = path.join(dir, '..', 'server')
    if (fs.existsSync(serverDir)) {
      this.walkAndProcess(serverDir, serverDir)
    }

    // Process out/ directory for static export
    const outDir = path.join(dir, '..', '..', 'out')
    if (fs.existsSync(outDir)) {
      this.walkAndProcess(outDir, outDir)
    }

    // Also process the direct output path
    this.walkAndProcess(dir, dir)
  }

  private walkAndProcess(dir: string, baseDir: string): void {
    if (!fs.existsSync(dir)) return

    const entries = fs.readdirSync(dir, { withFileTypes: true })

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)

      if (entry.isDirectory()) {
        this.walkAndProcess(fullPath, baseDir)
      } else if (entry.name.endsWith('.html')) {
        const relativePath = path.relative(baseDir, fullPath)

        if (matchesTargets(relativePath, this.config.targets)) {
          this.processFile(fullPath)
        }
      }
    }
  }

  private processFile(filePath: string): void {
    const html = fs.readFileSync(filePath, 'utf-8')
    const processed = processHtml(html, this.config)
    fs.writeFileSync(filePath, processed, 'utf-8')
  }
}

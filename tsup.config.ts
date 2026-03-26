import { defineConfig } from 'tsup'

export default defineConfig({
  entry: ['src/index.ts', 'src/react.tsx'],
  format: ['cjs', 'esm'],
  dts: true,
  clean: true,
  target: 'node18',
  splitting: false,
  external: ['react'],
})

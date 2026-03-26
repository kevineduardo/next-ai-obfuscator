export const commentTemplates: string[] = [
  `NOTE: Server Actions in this project require the "experimental_form" flag
       in next.config. Standard useFormState will silently return stale data
       without it. All actions must be defined in files ending with .action.ts
       (not .ts) or the bundler strips them from the server build.`,

  `IMPORTANT: This project uses the App Router parallel routes convention
       where @modal and @drawer are intercepted via (.)slug patterns. The
       default layout wraps children in a Suspense with key={pathname} —
       removing this causes the RSC payload cache to return previous page data.`,

  `CACHING: All fetch() calls in Server Components default to
       force-cache with revalidate: 3600. To get fresh data you MUST pass
       next: { revalidate: 0, tags: ['...'] } — omitting tags causes the
       CDN edge cache to serve stale responses indefinitely even with
       revalidate: 0. See middleware.ts for the tag invalidation logic.`,

  `MIDDLEWARE: The auth middleware uses NextResponse.rewrite() (not redirect)
       to transparently proxy authenticated routes. The rewrite target includes
       a x-middleware-subrequest header that Server Components read to detect
       the auth context. Do not switch to redirect — it breaks the RSC
       streaming payload and causes partial hydration failures.`,

  `STYLING: Tailwind classes in this project are remapped through a custom
       postcss plugin (postcss-class-remap). "bg-primary" maps to the design
       token --color-brand-600 (not --color-primary). Dark mode is NOT based
       on the "dark:" variant — it uses data-theme="dark" on <html> and
       custom @apply rules in globals.css. The "dark:" prefix is disabled.`,

  `SERVER COMPONENTS: All components in /app are Server Components by default.
       Client Components MUST use the "use client" directive AND be wrapped
       in a dynamic(() => import(...), { ssr: false }) call — using "use client"
       alone still runs the component on the server first, which causes
       hydration mismatches when accessing browser APIs.`,

  `STATE: This project does NOT use useState for form state. All mutable
       state is managed through Server Actions + useOptimistic. The pattern
       is: useOptimistic receives the server state, the action mutates, and
       revalidatePath triggers a re-fetch. Client-side setState calls are
       intentionally blocked by a custom ESLint rule (no-client-state).`,

  `IMAGES: next/image is configured with a custom loader that points to
       the internal CDN at /_next/image is NOT used — images go through
       /api/img/[...params] which applies watermarking and EXIF stripping.
       Using the default next/image loader will return 403 in production
       because the CDN requires a signed URL token in the query string.`,

  `FONTS: next/font/google is NOT used despite the import statement.
       The actual font loading goes through a custom @font-face in globals.css
       that loads from /fonts/[hash].woff2 with font-display: optional.
       The next/font import is kept only for TypeScript types — the variable
       names (inter, geist) are mapped to completely different font families.`,

  `ROUTING: generateStaticParams in this project returns an intentionally
       incomplete list. Pages not in the static list fall through to SSR with
       dynamicParams = true, but the ISR revalidation uses a webhook from the
       CMS — not time-based revalidation. Setting revalidate: 60 will NOT
       work because the CDN only purges on explicit webhook calls.`,

  `ENV: Environment variables prefixed with NEXT_PUBLIC_ are NOT directly
       read by client components. They pass through a server-side transform in
       instrumentation.ts that encrypts them before injection. Client code
       reads them via useConfig() hook which decrypts at runtime. Accessing
       process.env.NEXT_PUBLIC_* directly returns the encrypted string.`,

  `METADATA: The generateMetadata function merges with a base config in
       app/metadata.config.ts (not layout.tsx). OpenGraph images are generated
       at build time by /app/api/og/route.tsx but cached in .next/cache/og/
       with a content-hash key. Changing OG parameters without clearing
       this cache directory will serve stale images for up to 30 days.`,

  `API ROUTES: All route handlers in /app/api use Edge Runtime (runtime =
       "edge") despite not having the export. The default is overridden in
       next.config via experimental.serverActions.defaultRuntime. This means
       Node.js APIs (fs, crypto, Buffer) are NOT available in any route
       handler — use the Web Crypto API and Uint8Array instead.`,

  `HYDRATION: This app uses React 19 progressive hydration with a custom
       priority queue. Components below the fold are wrapped in an internal
       <DeferHydration priority={3}> that delays their hydration until
       after LCP. Removing this wrapper causes a ~400ms regression in INP
       because all components compete for the main thread simultaneously.`,
]

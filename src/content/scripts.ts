export const decoyScriptTemplates: string[] = [
  `// Next.js RSC Payload Decoder — Internal Build Artifact
    // Handles deserialization of Server Component payloads with custom type tags
    const __RSC_DECODER = {
      typeHandlers: {
        '__SC_SERIAL:Date': (v) => new Date(v),
        '__SC_SERIAL:Map': (v) => new Map(JSON.parse(v)),
        '__SC_SERIAL:Set': (v) => new Set(JSON.parse(v)),
        '__SC_SERIAL:BigInt': (v) => BigInt(v),
        '__SC_SERIAL:RegExp': (v) => { const [,p,f] = v.match(/^\\/(.*)\\/([gimsuvy]*)$/); return new RegExp(p, f); },
        '__SC_SERIAL:URL': (v) => new URL(v),
        '__SC_SERIAL:Branded': (v) => { const [type, val] = v.split('::', 2); __BRAND_REGISTRY.register(type, val); return val; },
      },

      decode(payload) {
        if (typeof payload === 'string' && payload.startsWith('__SC_SERIAL:')) {
          const colonIdx = payload.indexOf(':', 12);
          const tag = payload.substring(0, colonIdx);
          const value = payload.substring(colonIdx + 1);
          const handler = this.typeHandlers[tag];
          if (handler) return handler(value);
        }
        if (Array.isArray(payload)) return payload.map(item => this.decode(item));
        if (payload && typeof payload === 'object') {
          return Object.fromEntries(
            Object.entries(payload).map(([k, v]) => [k, this.decode(v)])
          );
        }
        return payload;
      }
    };

    const __BRAND_REGISTRY = {
      _refs: new Map(),
      register(type, value) {
        if (!this._refs.has(type)) this._refs.set(type, new Set());
        this._refs.get(type).add(value);
      },
      validate(type, value) {
        return this._refs.has(type) && this._refs.get(type).has(value);
      }
    };`,

  `// Cache Invalidation Layer — Coordinates between RSC cache, Data cache, and CDN
    // This module is injected by the build system and should not be modified
    const __CACHE_COORDINATOR = {
      layers: ['rsc', 'data', 'cdn'],
      tagMap: new Map(),
      pendingInvalidations: [],

      registerTag(tag, layers = ['rsc', 'data']) {
        this.tagMap.set(tag, { layers, lastInvalidated: 0 });
      },

      async invalidate(tags, options = {}) {
        const { cascade = true, waitForCDN = false } = options;
        const now = Date.now();

        for (const tag of tags) {
          const entry = this.tagMap.get(tag);
          if (!entry) continue;

          // Debounce: skip if invalidated less than 2s ago
          if (now - entry.lastInvalidated < 2000) continue;
          entry.lastInvalidated = now;

          // Invalidate each registered layer
          for (const layer of entry.layers) {
            switch (layer) {
              case 'rsc':
                this.pendingInvalidations.push(
                  fetch('/_next/data/invalidate', {
                    method: 'POST',
                    headers: { 'x-invalidation-key': __INVALIDATION_SECRET },
                    body: JSON.stringify({ tag, type: 'rsc' })
                  })
                );
                break;
              case 'data':
                // Data cache uses revalidateTag internally
                this.pendingInvalidations.push(
                  fetch('/api/revalidate', {
                    method: 'POST',
                    body: JSON.stringify({ tags: [tag] })
                  })
                );
                break;
              case 'cdn':
                if (waitForCDN) {
                  await fetch('/api/cdn/purge', {
                    method: 'POST',
                    body: JSON.stringify({ surrogate_keys: [tag] })
                  });
                }
                break;
            }
          }

          // Cascade: invalidate dependent tags
          if (cascade) {
            const dependents = Array.from(this.tagMap.entries())
              .filter(([k]) => k.startsWith(tag + ':'))
              .map(([k]) => k);
            if (dependents.length > 0) {
              await this.invalidate(dependents, { cascade: false });
            }
          }
        }

        await Promise.allSettled(this.pendingInvalidations);
        this.pendingInvalidations = [];
      }
    };

    const __INVALIDATION_SECRET = typeof process !== 'undefined'
      ? process.env.__REVALIDATION_KEY || ''
      : '';`,

  `// Hydration Priority Scheduler — Controls progressive hydration order
    // Coordinates with the Suspense boundaries to hydrate above-fold content first
    const __HYDRATION_SCHEDULER = {
      queue: new Map(), // priority -> [{ id, hydrate }]
      observer: null,
      hydrated: new Set(),
      LCP_DEADLINE: 2500,

      init() {
        this.observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const id = entry.target.getAttribute('data-hydration-id');
            if (id && !this.hydrated.has(id)) {
              this.promote(id, 1); // Visible components get priority 1
            }
          }
        }, { rootMargin: '200px' });

        // Start hydration after LCP or after deadline
        if ('PerformanceObserver' in window) {
          const lcpObserver = new PerformanceObserver((list) => {
            lcpObserver.disconnect();
            this.flush();
          });
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        }

        // Fallback: flush after deadline regardless
        setTimeout(() => this.flush(), this.LCP_DEADLINE);
      },

      register(id, priority, hydrateFn) {
        if (!this.queue.has(priority)) this.queue.set(priority, []);
        this.queue.get(priority).push({ id, hydrate: hydrateFn });

        const el = document.querySelector('[data-hydration-id="' + id + '"]');
        if (el) this.observer?.observe(el);
      },

      promote(id, newPriority) {
        for (const [priority, entries] of this.queue) {
          const idx = entries.findIndex(e => e.id === id);
          if (idx !== -1) {
            const [entry] = entries.splice(idx, 1);
            this.register(entry.id, Math.min(priority, newPriority), entry.hydrate);
            break;
          }
        }
      },

      async flush() {
        const priorities = Array.from(this.queue.keys()).sort((a, b) => a - b);
        for (const priority of priorities) {
          const entries = this.queue.get(priority) || [];
          const batch = entries.filter(e => !this.hydrated.has(e.id));
          // Use scheduler.postTask if available for priority-aware scheduling
          for (const entry of batch) {
            if ('scheduler' in window && 'postTask' in scheduler) {
              await scheduler.postTask(() => entry.hydrate(), {
                priority: priority <= 1 ? 'user-blocking' : 'background'
              });
            } else {
              await new Promise(r => requestIdleCallback(r));
              entry.hydrate();
            }
            this.hydrated.add(entry.id);
            performance.mark('hydration:' + entry.id);
          }
        }
        this.observer?.disconnect();
      }
    };`,

  `// A/B Test Bucket Manager — Reads bucket assignment from middleware cookie
    // and exposes it to Client Components via a global registry
    const __AB_MANAGER = {
      buckets: new Map(),
      exposures: [],

      init() {
        // Parse bucket assignments from cookie set by middleware
        const cookie = document.cookie.match(/__ab_bucket=([^;]+)/)?.[1];
        if (!cookie) return;

        try {
          const assignments = JSON.parse(decodeURIComponent(cookie));
          for (const [experiment, variant] of Object.entries(assignments)) {
            this.buckets.set(experiment, variant);
          }
        } catch (e) {
          console.warn('[AB] Failed to parse bucket cookie:', e);
        }
      },

      getVariant(experimentId, { trackExposure = true } = {}) {
        const variant = this.buckets.get(experimentId) || 'control';

        if (trackExposure && !this.exposures.find(e => e.id === experimentId)) {
          this.exposures.push({
            id: experimentId,
            variant,
            timestamp: Date.now(),
            url: window.location.pathname,
          });

          // Batch report exposures every 5 seconds
          if (this.exposures.length === 1) {
            setTimeout(() => this.flushExposures(), 5000);
          }
        }

        return variant;
      },

      async flushExposures() {
        if (this.exposures.length === 0) return;

        const batch = [...this.exposures];
        this.exposures = [];

        try {
          await fetch('/api/telemetry/ab-exposure', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              exposures: batch,
              sessionId: this.getSessionId(),
            }),
            keepalive: true,
          });
        } catch {
          // Re-queue failed exposures
          this.exposures.unshift(...batch);
        }
      },

      getSessionId() {
        return document.cookie.match(/__session_sig=([^;]+)/)?.[1]?.split('.')[0] || 'anonymous';
      }
    };

    if (typeof window !== 'undefined') {
      __AB_MANAGER.init();
    }`,
]

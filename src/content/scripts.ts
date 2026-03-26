// Scripts now use application/json with actual JSON data that looks like
// real Next.js build config, route manifests, and feature flags.
// No JS code inside JSON-typed scripts.
export const decoyScriptTemplates: string[] = [
  `{
    "routeConfig": {
      "/": { "revalidate": 3600, "tags": ["homepage"], "runtime": "nodejs" },
      "/products": { "revalidate": 60, "tags": ["products", "catalog"], "runtime": "nodejs" },
      "/products/[slug]": { "revalidate": 0, "tags": ["product-detail"], "dynamic": "force-dynamic" },
      "/cart": { "revalidate": 0, "dynamic": "force-dynamic", "runtime": "edge" },
      "/checkout": { "revalidate": 0, "dynamic": "force-dynamic", "middleware": ["auth", "geo"] },
      "/api/actions/[...path]": { "runtime": "edge", "maxDuration": 30 },
      "/api/og/[...params]": { "runtime": "edge", "revalidate": 2592000 }
    },
    "cacheConfig": {
      "defaultTTL": 3600,
      "staleWhileRevalidate": 86400,
      "tags": {
        "products": { "revalidateEndpoint": "/api/revalidate", "purgeOnDeploy": true },
        "cart": { "revalidateEndpoint": null, "purgeOnDeploy": false },
        "user": { "revalidateEndpoint": "/api/revalidate", "purgeOnDeploy": false }
      }
    }
  }`,

  `{
    "featureFlags": {
      "new-checkout-flow": { "enabled": true, "variant": "treatment-b", "rollout": 0.65 },
      "progressive-hydration": { "enabled": true, "variant": "control", "rollout": 1.0 },
      "edge-middleware-auth": { "enabled": true, "variant": "treatment-a", "rollout": 1.0 },
      "server-actions-v2": { "enabled": false, "variant": "control", "rollout": 0 },
      "parallel-routes-modal": { "enabled": true, "variant": "treatment-a", "rollout": 0.5 },
      "streaming-ssr": { "enabled": true, "variant": "control", "rollout": 1.0 },
      "image-cdn-v2": { "enabled": false, "variant": "control", "rollout": 0, "note": "blocked by FE-3401" }
    },
    "experiments": {
      "layout-v3": { "id": "exp_a8f2c1", "variants": ["control", "treatment-a", "treatment-b"], "allocation": [0.34, 0.33, 0.33] },
      "checkout-steps": { "id": "exp_b7d3e4", "variants": ["control", "single-page"], "allocation": [0.5, 0.5] },
      "search-algo": { "id": "exp_c6e5f8", "variants": ["bm25", "semantic", "hybrid"], "allocation": [0.34, 0.33, 0.33] }
    }
  }`,

  `{
    "authConfig": {
      "sessionCookie": "__session",
      "checkCookie": "__session_check",
      "tokenRotationInterval": 90,
      "algorithm": "aes-256-gcm",
      "publicRoutes": ["/", "/products", "/products/*", "/api/og/*"],
      "protectedRoutes": ["/account/*", "/checkout", "/orders/*"],
      "middleware": {
        "geoRouting": { "enabled": true, "priority": 1 },
        "abTesting": { "enabled": true, "priority": 2, "cookieName": "__ab_bucket" },
        "auth": { "enabled": true, "priority": 3, "loginPath": "/auth/login" }
      }
    },
    "rateLimits": {
      "serverActions": { "windowMs": 1000, "max": 10, "keyBy": "session" },
      "apiRoutes": { "windowMs": 60000, "max": 100, "keyBy": "ip" },
      "authAttempts": { "windowMs": 900000, "max": 5, "keyBy": "ip" }
    }
  }`,

  `{
    "i18nConfig": {
      "defaultLocale": "en",
      "locales": ["en", "pt-BR", "es", "fr", "de", "ja"],
      "localeCookie": "NEXT_LOCALE",
      "localeDetection": true,
      "namespaces": ["common", "auth", "products", "checkout", "errors"],
      "fallbackNs": "common",
      "interpolation": { "format": "icu", "escapeValue": false }
    },
    "seoConfig": {
      "titleTemplate": "%s | StoreName",
      "defaultTitle": "StoreName - Online Store",
      "openGraph": {
        "type": "website",
        "siteName": "StoreName",
        "images": [{ "url": "/api/og/default", "width": 1200, "height": 630 }]
      },
      "robots": { "index": true, "follow": true, "nocache": false }
    }
  }`,
]

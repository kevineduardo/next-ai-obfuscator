export interface FakeAttributeSet {
  attrs: Record<string, string>
}

// Attributes that look like real Next.js/React internal markers
// or common library conventions
export const fakeAttributeSets: FakeAttributeSet[] = [
  {
    attrs: {
      'data-testid': 'main-content',
      'data-segment': 'page',
    },
  },
  {
    attrs: {
      'data-testid': 'product-grid',
      'data-page': '1',
      'data-total': '48',
    },
  },
  {
    attrs: {
      'data-slot': 'content',
      'data-layout': 'default',
    },
  },
  {
    attrs: {
      'data-state': 'idle',
      'data-pending': 'false',
    },
  },
  {
    attrs: {
      'data-testid': 'hero-section',
      'data-variant': 'treatment-b',
    },
  },
  {
    attrs: {
      'data-radix-scroll-area-viewport': '',
      'data-orientation': 'vertical',
    },
  },
  {
    attrs: {
      'data-side': 'bottom',
      'data-align': 'center',
      'data-state': 'closed',
    },
  },
  {
    attrs: {
      'data-testid': 'nav-menu',
      'data-collapsed': 'false',
    },
  },
]

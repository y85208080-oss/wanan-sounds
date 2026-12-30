import { defineConfig, fontProviders } from 'astro/config';

import react from '@astrojs/react';
import { AstroPWAIntegration as AstroPWA } from '@vite-pwa/astro';
const base = process.env.DEPLOY_BASE || '/';

export default defineConfig({ devToolbar: { enabled: false },
  base,
  fonts: [
    {
      cssVariable: '--font-inter',
      name: 'Inter',
      provider: fontProviders.google(),
      styles: ['normal'],
      subsets: ['latin'],
      weights: [400, 500],
    },
    {
      cssVariable: '--font-inter-tight',
      name: 'Inter Tight',
      provider: fontProviders.google(),
      styles: ['normal'],
      subsets: ['latin'],
      weights: [600, 700],
    },
    {
      cssVariable: '--font-fraunces',
      name: 'Fraunces',
      provider: fontProviders.google(),
      styles: ['normal'],
      subsets: ['latin'],
      weights: [400, 500, 600],
    },
  ],
  integrations: [
    react(),
    AstroPWA({
      manifest: {
        background_color: '#09090b',
        description: '84 种中文自然声音，自由混音与睡眠定时。',
        display: 'standalone',
        icons: [
          ...[72, 128, 144, 152, 192, 256, 512].map(size => ({
            sizes: `${size}x${size}`,
            src: `${base}assets/pwa/${size}.png`,
            type: 'image/png',
          })),
        ],
        name: '晚安片刻',
        orientation: 'any',
        scope: base,
        short_name: '晚安片刻',
        start_url: base,
        theme_color: '#09090b',
      },
      registerType: 'prompt',
      generateSW: {
        globPatterns: ['**/*.{html,js,css,svg,png,woff2}'],
        maximumFileSizeToCacheInBytes: 32 * 1024 * 1024,
        navigateFallback: base,
      },
    }),
  ],
});


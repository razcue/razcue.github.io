// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import UnoCSS from '@unocss/astro';
import mdx from '@astrojs/mdx';

// https://astro.build/config
export default defineConfig({
  site: 'https://razcue.github.io',
  integrations: [
    // Preact with React compat: components import hooks and types from
    // preact/compat, which keeps React semantics (onChange, className) for
    // ~10KB of runtime instead of React's ~60KB
    preact({ compat: true }),
    mdx(),
    UnoCSS({
      presets: [
        // Add UnoCSS presets here
      ],
    }),
  ],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: {
      prefixDefaultLocale: false,
    },
  },
  build: {
    // Keep the ~8KB (gzip) stylesheet external: inlining it was measured slower
    // (blog FCP 0.75s -> 1.1s), since it bloats every HTML response
    inlineStylesheets: 'auto',
    assets: '_astro',
  },
  markdown: {
    // github-dark renders comments at 3:1 contrast; this variant passes WCAG AA
    shikiConfig: { theme: 'github-dark-default' },
  },
  compressHTML: true,
  output: 'static',
  vite: {
    build: {
      cssCodeSplit: true,
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: true,
          drop_debugger: true,
          pure_funcs: ['console.log', 'console.info'],
        },
        mangle: true,
        format: {
          comments: false,
        },
      },
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            // Keep the UI runtime in its own long-cached chunk
            if (id.includes('node_modules/preact')) {
              return 'vendor-preact';
            }
          },
          // Optimize chunk file names for better caching
          chunkFileNames: '_astro/[name].[hash].js',
          entryFileNames: '_astro/[name].[hash].js',
          assetFileNames: '_astro/[name].[hash][extname]',
        },
      },
    },
  },
});

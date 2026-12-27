import { defineConfig, presetIcons } from 'unocss';
import presetWind4 from '@unocss/preset-wind4';

export default defineConfig({
  presets: [
    presetWind4(),
    presetIcons({
      collections: {
        tabler: () =>
          import('@iconify-json/tabler/icons.json').then((i) => i.default),
      },
      extraProperties: {
        display: 'inline-block',
        'vertical-align': 'middle',
      },
    }),
  ],
  variants: [
    // `short:` = phones and tablets with little height (small phones, or a
    // browser with its toolbars showing), so each home section fits one screen
    (matcher) =>
      matcher.startsWith('short:')
        ? {
            matcher: matcher.slice('short:'.length),
            parent: '@media (max-width: 1023.9px) and (max-height: 760px)',
          }
        : matcher,
  ],
  theme: {
    colors: {
      // Theme semantic colors using CSS variables
      bg: 'var(--bg)',
      surface: 'var(--surface)',
      text: 'var(--text)',
      'text-secondary': 'var(--text-secondary)',
      accent: 'var(--accent)',
    },
  },
});

import { useState, useEffect } from 'preact/compat';
import { setStoredTheme, applyTheme, type Theme } from '../utils/theme';
import type { Messages } from '../utils/i18n';

interface ThemeToggleProps {
  t: Messages<'a11y'>;
}

export default function ThemeToggle({ t }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // The inline script in BaseLayout already applied the theme before paint
    setTheme(
      document.documentElement.getAttribute('data-theme') === 'light'
        ? 'light'
        : 'dark'
    );
  }, []);

  // Rendered before hydration, when the theme isn't known yet
  if (!theme) {
    return (
      <button
        type="button"
        className="p-2 rounded-lg text-text-secondary transition-colors cursor-pointer"
        aria-label={t.a11y.toggleTheme}
      >
        <i className="i-tabler-moon h-6 w-6" aria-hidden="true" />
      </button>
    );
  }

  const toggleTheme = () => {
    const newTheme: Theme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    setStoredTheme(newTheme);
    applyTheme(newTheme);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 rounded-lg text-text-secondary hover:text-accent transition-colors cursor-pointer"
      aria-label={theme === 'dark' ? t.a11y.switchToLight : t.a11y.switchToDark}
    >
      {theme === 'dark' ? (
        <i className="i-tabler-sun h-6 w-6" aria-hidden="true" />
      ) : (
        <i className="i-tabler-moon h-6 w-6" aria-hidden="true" />
      )}
    </button>
  );
}

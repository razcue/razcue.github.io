export type Theme = 'light' | 'dark';

// The initial theme (stored choice, else the system preference) is applied
// before first paint by the inline script in BaseLayout.astro.

export function setStoredTheme(theme: Theme): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage can be unavailable (private mode, blocked site data)
  }
}

export function applyTheme(theme: Theme): void {
  if (typeof window !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

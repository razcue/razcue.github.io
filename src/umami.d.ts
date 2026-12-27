// Set by the Umami script when analytics are on (see BaseLayout.astro)
interface Window {
  umami?: { track: (event: string, data?: Record<string, string>) => void };
}

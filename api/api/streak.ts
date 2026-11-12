import type { VercelRequest, VercelResponse } from '@vercel/node';

// GitHub streak card for the homepage, served through Vercel's CDN with
// stale-while-revalidate: visitors get the cached SVG from the edge right
// away, and the CDN refreshes it from the (slow, sometimes sleeping) Heroku
// service in the background. If Heroku is down, the last good card is served.
//
//   GET /api/streak?theme=dark|light&locale=en|es

const UPSTREAM = 'https://github-readme-streak-stats.herokuapp.com/';
const USER = 'razcue';

// Card colors per site theme (match src/styles/global.css)
const THEMES = {
  dark: {
    border: '1E293B',
    accent: '64ffda',
    dates: '8892b0',
    excludeDaysLabel: '0a192f',
  },
  light: {
    border: 'E2E8F0',
    accent: '0369A1',
    dates: '64748B',
    excludeDaysLabel: 'FFFFFF',
  },
} as const;
const LOCALES = ['en', 'es'] as const;

const HOUR = 60 * 60;
// Browser: 1h. CDN: fresh for 1h, then serve stale while revalidating for up
// to a week, and keep serving it for a week if the upstream errors.
const CACHE_OK = `public, max-age=${HOUR}, s-maxage=${HOUR}, stale-while-revalidate=${7 * 24 * HOUR}, stale-if-error=${7 * 24 * HOUR}`;
const MAX_BYTES = 200_000;

function upstreamUrl(theme: keyof typeof THEMES, locale: string): string {
  const c = THEMES[theme];
  const params = new URLSearchParams({
    user: USER,
    theme: 'transparent',
    hide_border: 'true',
    exclude_days: 'Sun,Sat',
    card_width: '370',
    card_height: '170',
    border: c.border,
    stroke: c.accent,
    ring: c.accent,
    fire: c.accent,
    currStreakNum: c.accent,
    currStreakLabel: c.accent,
    sideNums: c.accent,
    sideLabels: c.accent,
    dates: c.dates,
    excludeDaysLabel: c.excludeDaysLabel,
    locale,
  });
  return `${UPSTREAM}?${params}`;
}

export default async function handler(
  request: VercelRequest,
  response: VercelResponse
) {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.setHeader('Allow', 'GET, HEAD');
    return response.status(405).end();
  }

  // Only known values reach the upstream URL (no open proxy)
  const theme = request.query.theme === 'light' ? 'light' : 'dark';
  const locale = LOCALES.find((l) => l === request.query.locale) ?? 'en';

  // The SVG comes from a third party: never let it run script or load
  // anything if someone opens it directly
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:"
  );

  try {
    const upstream = await fetch(upstreamUrl(theme, locale), {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'image/svg+xml' },
    });
    const type = upstream.headers.get('content-type') ?? '';
    if (!upstream.ok || !type.includes('svg')) {
      throw new Error(`upstream ${upstream.status} ${type}`);
    }
    const svg = await upstream.text();
    if (svg.length > MAX_BYTES || !svg.trimStart().startsWith('<svg')) {
      throw new Error('unexpected upstream body');
    }

    response.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    response.setHeader('Cache-Control', CACHE_OK);
    return response.status(200).send(svg);
  } catch (error) {
    console.error('streak:', error);
    // Not cacheable, so the CDN keeps serving its last good copy
    // (stale-if-error) and retries on the next request
    response.setHeader('Cache-Control', 'no-store');
    return response.status(502).end();
  }
}

import type { VercelRequest, VercelResponse } from '@vercel/node';

// GitHub streak card for the homepage, drawn here from GitHub's public
// contributions page and served through Vercel's CDN with
// stale-while-revalidate: visitors get the cached SVG from the edge right away.
// If GitHub is down, the last good card is served.
//
//   GET /api/streak?theme=dark|light&locale=en|es

const UPSTREAM = 'https://github.com/users/razcue/contributions';

// Card colors per site theme (match src/styles/global.css)
const THEMES = {
  dark: { accent: '#64ffda', text: '#8892b0', line: '#1E293B' },
  light: { accent: '#0369A1', text: '#64748B', line: '#E2E8F0' },
} as const;
const LABELS = {
  en: {
    total: 'Contributions',
    current: 'Current streak',
    longest: 'Longest streak',
    year: 'last 12 months',
    days: 'weekdays in a row',
  },
  es: {
    total: 'Contribuciones',
    current: 'Racha actual',
    longest: 'Racha más larga',
    year: 'últimos 12 meses',
    days: 'días hábiles seguidos',
  },
} as const;
const LOCALES = ['en', 'es'] as const;

const HOUR = 60 * 60;
// Browser: 1h. CDN: fresh for 1h, then serve stale while revalidating for up
// to a week, and keep serving it for a week if the upstream errors.
const CACHE_OK = `public, max-age=${HOUR}, s-maxage=${HOUR}, stale-while-revalidate=${7 * 24 * HOUR}, stale-if-error=${7 * 24 * HOUR}`;

interface Stats {
  total: number;
  current: number;
  longest: number;
}

// Each day is a <td data-date id> with its count in a <tool-tip for=id>
// ("3 contributions on ..." or "No contributions on ...")
export function parseStats(html: string, today: string): Stats {
  const counts = new Map<string, number>();
  for (const [, id, text] of html.matchAll(
    /<tool-tip[^>]*\sfor="([^"]+)"[^>]*>([^<]*)/g
  )) {
    counts.set(id, parseInt(text.replace(/,/g, ''), 10) || 0);
  }

  const days: Array<{ date: string; count: number }> = [];
  for (const [tag] of html.matchAll(/<td[^>]*\sdata-date="[^"]+"[^>]*>/g)) {
    const date = tag.match(/data-date="([^"]+)"/)?.[1] ?? '';
    const count = counts.get(tag.match(/\sid="([^"]+)"/)?.[1] ?? '');
    if (count === undefined) throw new Error(`no count for ${date}`);
    if (date <= today) days.push({ date, count });
  }
  // GitHub changed its markup: fail, so the CDN keeps the last good card
  if (days.length < 300) throw new Error(`only ${days.length} days found`);
  days.sort((a, b) => a.date.localeCompare(b.date));

  let total = 0;
  let run = 0;
  let longest = 0;
  for (const { date, count } of days) {
    total += count;
    const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
    // Weekends neither break nor extend a streak, and today isn't over yet
    if (weekday === 0 || weekday === 6) continue;
    if (count > 0) run++;
    else if (date !== today) run = 0;
    longest = Math.max(longest, run);
  }
  return { total, current: run, longest };
}

function renderCard(
  { total, current, longest }: Stats,
  theme: keyof typeof THEMES,
  locale: keyof typeof LABELS
): string {
  const c = THEMES[theme];
  const l = LABELS[locale];
  const column = (x: number, value: number, label: string, note: string) =>
    `<text x="${x}" y="76" font-size="28" font-weight="700" fill="${c.accent}">${value}</text>` +
    `<text x="${x}" y="104" font-size="12" font-weight="600" fill="${c.accent}">${label}</text>` +
    `<text x="${x}" y="124" font-size="10" fill="${c.text}">${note}</text>`;
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="370" height="170" viewBox="0 0 370 170" role="img" font-family="system-ui, 'Segoe UI', Ubuntu, sans-serif" text-anchor="middle">` +
    `<title>${l.total}: ${total}. ${l.current}: ${current}. ${l.longest}: ${longest}.</title>` +
    `<path d="M123.5 44v84M246.5 44v84" stroke="${c.line}"/>` +
    column(62, total, l.total, l.year) +
    column(185, current, l.current, l.days) +
    column(308, longest, l.longest, l.days) +
    `</svg>`
  );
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

  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader(
    'Content-Security-Policy',
    "default-src 'none'; style-src 'unsafe-inline'; img-src data:"
  );

  try {
    const upstream = await fetch(UPSTREAM, {
      signal: AbortSignal.timeout(8000),
      headers: { Accept: 'text/html' },
    });
    if (!upstream.ok) throw new Error(`upstream ${upstream.status}`);
    const today = new Date().toISOString().slice(0, 10);
    const svg = renderCard(
      parseStats(await upstream.text(), today),
      theme,
      locale
    );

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

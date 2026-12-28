import {
  BACKUP_STALE_MS,
  BACKUP_URL,
  PAGE_MARKER,
  PRIMARY_STALE_MS,
  PRIMARY_URL,
} from './config.ts';
import type { PublicResults, ServiceHistory } from './types.ts';

// The same page for both addresses: the Worker prints it, and the site's
// /status/ page builds it in the browser from the backup's results.

export const styles = `
:root{color-scheme:light dark;--bg:#fff;--surface:#f8fafc;--line:#cbd5e1;--text:#1e293b;--muted:#5b6b82;--accent:#0369a1;--good:#15803d;--bad:#b91c1c;--warn:#a16207}
@media (prefers-color-scheme:dark){:root{--bg:#0a192f;--surface:#112240;--line:#2b3d5f;--text:#e6f1ff;--muted:#9aa7c2;--accent:#64ffda;--good:#4ade80;--bad:#f87171;--warn:#facc15}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif}
.page{max-width:44rem;margin:0 auto;padding:2rem 1rem 3rem}
.page h1{margin:0;font-size:1rem;font-weight:600;color:var(--muted)}
.overall{margin:.25rem 0 0;font-size:clamp(1.5rem,7vw,2.25rem);line-height:1.2;font-weight:700;text-wrap:balance}
.checked{margin:.5rem 0 0;color:var(--muted)}
.page h2{margin:2.25rem 0 0;font-size:1.25rem}
.page h3{margin:.75rem 0 .375rem;font-size:1rem;font-weight:500;color:var(--muted)}
.page ul{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:.5rem;background:var(--surface)}
.page li{padding:.75rem 1rem}
.page li+li{border-top:1px solid var(--line)}
.row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:.125rem 1rem}
.name{font-weight:500}
.good{color:var(--good)}.bad{color:var(--bad)}.warn{color:var(--warn)}.quiet{color:var(--muted)}
.days{display:block;width:100%;height:1.5rem;margin-top:.5rem}
.days .u{fill:var(--good)}.days .d{fill:var(--bad)}.days .n{fill:var(--line)}
.scale{display:flex;justify-content:space-between;gap:1rem;margin:.25rem 0 0;font-size:.875rem;color:var(--muted)}
.page footer{margin-top:2.25rem;color:var(--muted)}
.page a{color:var(--accent);text-decoration:underline}
.page a:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
`;

// Inline, so the Worker has a single page to serve
const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Ccircle cx='8' cy='8' r='7' fill='%2315803d'/%3E%3C/svg%3E";

const escapeHtml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (char) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        char
      ] ?? char
  );

const utc = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const time = (at: number) =>
  `<time datetime="${new Date(at).toISOString()}">${utc.format(at)} UTC</time>`;

const PROVIDER_LABELS = {
  working: ['good', 'Working'],
  degraded: ['warn', 'Degraded'],
  outage: ['bad', 'Outage'],
  unknown: ['quiet', 'Unknown'],
} as const;

export function overallState(
  results: PublicResults,
  now: number
): { tone: 'good' | 'bad' | 'warn'; text: string } {
  const limit =
    results.monitor === 'primary' ? PRIMARY_STALE_MS : BACKUP_STALE_MS;
  if (now - results.checkedAt > limit) {
    return { tone: 'warn', text: 'These results are out of date' };
  }
  if (results.services.some(({ status }) => status === 'down')) {
    return { tone: 'bad', text: 'Some services are down' };
  }
  if (results.services.some(({ status }) => status === 'unknown')) {
    return { tone: 'warn', text: 'Some services are still being checked' };
  }
  return { tone: 'good', text: 'All systems operational' };
}

const percent = (uptime: number) =>
  // Never round an outage up to a perfect score
  `${uptime === 100 ? '100' : Math.min(uptime, 99.99).toFixed(2)}%`;

function historyHtml({ days, uptime }: ServiceHistory): string {
  // One shape per run of equal days keeps the page small
  const bars = [...days.matchAll(/(.)\1*/g)]
    .map(
      ({ 0: run, 1: letter, index }) =>
        `<rect class="${letter}" x="${index}" width="${run.length}" height="10"/>`
    )
    .join('');
  const total = (letter: string) => days.split(letter).length - 1;
  const down = total('d');
  const empty = total('n');
  const summary = [
    uptime === null ? 'No data yet' : `${percent(uptime)} uptime`,
    down > 0 && `${down} ${down === 1 ? 'day' : 'days'} with downtime`,
    empty > 0 && `no data for ${empty} ${empty === 1 ? 'day' : 'days'}`,
  ]
    .filter(Boolean)
    .join(', ');
  return (
    `<svg class="days" viewBox="0 0 ${days.length} 10" preserveAspectRatio="none" aria-hidden="true">${bars}</svg>` +
    `<p class="scale"><span>Last ${days.length} days</span><span>${summary}</span></p>`
  );
}

export function renderStatus(results: PublicResults, now: number): string {
  const overall = overallState(results, now);
  const projects = [...new Set(results.services.map((s) => s.project))];

  const serviceHtml = (service: PublicResults['services'][number]) => {
    const state = {
      up: '<span class="good">Up</span>',
      down: `<span class="bad">Down since ${time(service.since)}</span>`,
      unknown: '<span class="quiet">Not checked yet</span>',
    }[service.status];
    const history = results.history?.[service.id];
    return `<li><div class="row"><span class="name">${escapeHtml(service.name)}</span>${state}</div>${history ? historyHtml(history) : ''}</li>`;
  };

  const providersHtml = (project: string) => {
    const rows = results.providers
      .filter((provider) => provider.projects?.includes(project))
      .map(({ name, status }) => {
        const [tone, label] = PROVIDER_LABELS[status];
        return `<li class="row"><span class="name">${escapeHtml(name)}</span><span class="${tone}">${label}</span></li>`;
      })
      .join('');
    return rows && `<h3>Providers</h3><ul>${rows}</ul>`;
  };

  const projectHtml = projects
    .map((project) => {
      const rows = results.services
        .filter((service) => service.project === project)
        .map(serviceHtml)
        .join('');
      return `<section><h2>${escapeHtml(project)}</h2><h3>Services</h3><ul>${rows}</ul>${providersHtml(project)}</section>`;
    })
    .join('');

  return (
    `<p class="overall ${overall.tone}">${overall.text}</p>` +
    `<p class="checked">Last check: ${time(results.checkedAt)}</p>` +
    projectHtml
  );
}

export function renderDocument(
  results: PublicResults | null,
  now: number
): string {
  const content = results
    ? renderStatus(results, now)
    : '<p class="overall warn">No results yet</p>';
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Status - Rayko Azcue Pérez</title>
<meta name="description" content="Live status of Rayko Azcue Pérez's projects and the services they use.">
<link rel="canonical" href="${PRIMARY_URL}/">
<link rel="icon" href="${ICON}">
<style>${styles}</style>
</head>
<body>
<main class="page" ${PAGE_MARKER}>
<h1>Status of Rayko Azcue Pérez's projects</h1>
${content}
<footer><p>Checked every 5 minutes. A second monitor runs apart from this one: <a href="${BACKUP_URL}">see the backup page</a>.</p>
<p><a href="https://razcue.github.io/">razcue.github.io</a></p></footer>
</main>
</body>
</html>`;
}

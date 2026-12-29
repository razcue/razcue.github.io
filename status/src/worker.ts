import type { Secrets } from './channels/channels.ts';
import { TURNS_CRON } from './core/config.ts';
import { runMonitor } from './core/monitor.ts';
import { providers, services } from './core/services.ts';
import { renderDocument } from './core/view.ts';
import { readMemory, readResults, saveRun, type Database } from './store.ts';

export interface Env extends Secrets {
  DB: Database;
}

const HEADERS = {
  'Cache-Control': 'public, max-age=30',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
};
const PAGE_HEADERS = {
  ...HEADERS,
  'Content-Type': 'text/html; charset=utf-8',
  'Content-Security-Policy':
    "default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

// A local test run has no schedule and checks everything
const halfOf = (cron?: string) =>
  cron ? (cron === TURNS_CRON ? 'turns' : 'steady') : undefined;

export default {
  async scheduled(event: { cron?: string }, env: Env): Promise<void> {
    const report = await runMonitor({
      kind: 'primary',
      memory: await readMemory(env.DB),
      services,
      providers,
      half: halfOf(event.cron),
      secrets: env,
      // Workers reject a fetch that is called as a method of another object
      fetch: (input, init) => fetch(input, init),
      now: Date.now,
    });
    await saveRun(env.DB, report, Date.now());
    if (!report.delivered) console.error('No channel took the message');
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      return new Response('Method not allowed', { status: 405 });
    }
    const { pathname } = new URL(request.url);
    if (pathname === '/') {
      const results = await readResults(env.DB);
      return new Response(renderDocument(results, Date.now()), {
        headers: PAGE_HEADERS,
      });
    }
    if (pathname === '/status.json') {
      const results = await readResults(env.DB);
      return Response.json(results ?? {}, {
        headers: { ...HEADERS, 'Access-Control-Allow-Origin': '*' },
      });
    }
    return new Response('Not found', { status: 404 });
  },
};

import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import {
  BACKUP_RESULTS_URL,
  PAGE_MARKER,
  PRIMARY_URL,
} from '../src/core/config.ts';
import { emptyMemory, runMonitor } from '../src/core/monitor.ts';
import { TEST_INBOX } from '../src/core/checks.ts';
import type { RunOptions, RunReport } from '../src/core/monitor.ts';
import { providers, services } from '../src/core/services.ts';
import type { CheckContext, Memory, MonitorKind } from '../src/core/types.ts';
import type { Database, Statement } from '../src/store.ts';

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;
// Wednesday 30 December 2026, 10:00 in Havana
export const START = Date.parse('2026-12-30T15:00:00Z');

export const SECRETS = {
  TELEGRAM_BOT_TOKEN: 'telegram-secret',
  TELEGRAM_CHAT_ID: 'chat-id-secret',
  RESEND_API_KEY: 'resend-secret',
  ALERT_EMAIL: 'alerts@example.com',
};

export const URLS = {
  home: 'https://razcue.github.io/',
  chat: 'https://razcue-github-io.vercel.app/api/chat',
  contact: 'https://razcue-github-io.vercel.app/api/contact',
  comments:
    'https://giscus.app/api/discussions?repo=razcue%2Frazcue.github.io&term=astro-changes-everything&category=&number=0&strict=true&first=1',
  docs: 'https://razcue.github.io/agent-kit/en',
  game: 'https://t3super.razcue-dev.workers.dev/',
  vercel: 'https://www.vercel-status.com/api/v2/status.json',
  groq: 'https://groqstatus.com/api/v2/status.json',
  telegram: `https://api.telegram.org/bot${SECRETS.TELEGRAM_BOT_TOKEN}/sendMessage`,
  email: 'https://api.resend.com/emails',
  // Not an address: the fake network sends the test email here
  testEmail: 'test-email',
  sentEmail: 'https://api.resend.com/emails/test-1',
  npm: 'https://registry.npmjs.org/@razcue/agent-kit/latest',
  npmFile: 'https://registry.npmjs.org/agent-kit.tgz',
  clone:
    'https://github.com/razcue/agent-kit.git/info/refs?service=git-upload-pack',
  marketplace:
    'https://raw.githubusercontent.com/razcue/agent-kit/HEAD/.claude-plugin/marketplace.json',
  manifest:
    'https://raw.githubusercontent.com/razcue/agent-kit/HEAD/plugin/.claude-plugin/plugin.json',
  play: 'https://t3super-play.razcue-dev.workers.dev/',
  online: 'https://hkknprtqlhhvxozvjboa.supabase.co/functions/v1/match',
  database:
    'https://hkknprtqlhhvxozvjboa.supabase.co/rest/v1/profiles?select=id&limit=1',
};

type Reply = Response | Error | 'hang';
type Handler = (sent: Sent) => Reply;

export interface Sent {
  url: string;
  method: string;
  body: Record<string, unknown>;
  headers: Record<string, string>;
}

const json = (value: unknown, status = 200) => Response.json(value, { status });

// A world where everything works; each test breaks one part of it
export class World {
  now = START;
  requests: Sent[] = [];
  sleeps: number[] = [];
  onSleep: () => void = () => {};
  peerCheckedAt: () => number = () => this.now;
  memory: Memory = emptyMemory();
  routes = new Map<string, Handler>();
  kind: MonitorKind;

  constructor(kind: MonitorKind = 'primary') {
    this.kind = kind;
    const everyPage = `<html lang="es" ${PAGE_MARKER}>Rayko Azcue agent-kit T3Super <title>Contributions: 1`;
    for (const url of [
      URLS.home,
      `${URLS.home}es/`,
      URLS.docs,
      URLS.game,
      URLS.play,
      `${PRIMARY_URL}/`,
      'https://razcue-github-io.vercel.app/api/streak?locale=en&theme=dark',
    ]) {
      this.on(url, () => new Response(everyPage));
    }
    this.on(URLS.comments, () => json({ discussion: { comments: [] } }));
    this.on(URLS.chat, () => json({ reply: 'Rayko builds software.' }));
    this.on(URLS.contact, ({ method }) =>
      method === 'GET'
        ? json({ email: 'working' })
        : json({ error: 'All fields are required' }, 400)
    );
    this.on(URLS.testEmail, () => json({ id: 'test-1' }));
    this.on(URLS.sentEmail, () => json({ last_event: 'delivered' }));
    this.on(URLS.npm, () => json({ dist: { tarball: URLS.npmFile } }));
    this.on(URLS.npmFile, () => new Response());
    this.on(URLS.clone, () => new Response('refs'));
    this.on(URLS.marketplace, () =>
      json({ plugins: [{ name: 'agent-kit', source: './plugin' }] })
    );
    this.on(URLS.manifest, () => json({ name: 'agent-kit' }));
    this.on(URLS.online, () => json({ error: 'Sign in to play online' }, 401));
    this.on(URLS.database, () => json({ code: '42501' }, 401));
    for (const { url } of providers) {
      this.on(url, () => json({ status: { indicator: 'none' } }));
    }
    const peer = () => json({ checkedAt: this.peerCheckedAt() });
    this.on(BACKUP_RESULTS_URL, peer);
    this.on(`${PRIMARY_URL}/status.json`, peer);
    this.on(URLS.telegram, () => json({ ok: true }));
    this.on(URLS.email, () => json({ id: '1' }));
  }

  on(url: string, handler: Handler) {
    this.routes.set(url, handler);
  }

  fetch: typeof fetch = async (input, init) => {
    const body = init?.body ? JSON.parse(String(init.body)) : {};
    const url = body.to === TEST_INBOX ? URLS.testEmail : String(input);
    const sent: Sent = {
      url,
      method: init?.method ?? 'GET',
      body,
      headers: Object.fromEntries(new Headers(init?.headers)),
    };
    this.requests.push(sent);
    const reply = this.routes.get(url)?.(sent) ?? new Error(`no route: ${url}`);
    if (reply instanceof Response) return reply;
    if (reply instanceof Error) throw reply;
    return new Promise((_, reject) => {
      // Abort timers don't keep Node running, so this one does
      const alive = setTimeout(() => {}, 5000);
      init?.signal?.addEventListener('abort', () => {
        clearTimeout(alive);
        reject(new Error('abort'));
      });
    });
  };

  context = (timeoutMs?: number): CheckContext => ({
    fetch: this.fetch,
    timeoutMs,
    resendKey: SECRETS.RESEND_API_KEY,
    wait: async () => {},
  });

  async run(options: Partial<RunOptions> = {}): Promise<RunReport> {
    this.requests = [];
    const report = await runMonitor({
      kind: this.kind,
      memory: this.memory,
      services,
      providers,
      secrets: SECRETS,
      fetch: this.fetch,
      now: () => this.now,
      timeoutMs: 50,
      wait: async () => {},
      sleep:
        this.kind === 'backup'
          ? async (ms) => {
              this.sleeps.push(ms);
              this.now += ms;
              this.onSleep();
            }
          : undefined,
      ...options,
    });
    // What the platforms store is JSON
    this.memory = JSON.parse(JSON.stringify(report.memory));
    return report;
  }

  async runAfter(ms: number, options: Partial<RunOptions> = {}) {
    this.now += ms;
    return this.run(options);
  }

  calls = (url: string) => this.requests.filter((sent) => sent.url === url);
  emails = () => this.calls(URLS.email).map(({ body }) => String(body.text));
  telegrams = () =>
    this.calls(URLS.telegram).map(({ body }) => String(body.text));
  messages = () => [...this.emails(), ...this.telegrams()];
}

export const down: Handler = () => new Response('broken', { status: 500 });

export const statusOf = ({ results }: RunReport, id: string) =>
  results.services.find((service) => service.id === id)?.status;

// D1 is SQLite, so the real migration and queries run here
export function testDatabase(): Database {
  const db = new DatabaseSync(':memory:');
  db.exec(
    readFileSync(
      new URL('../migrations/0001_init.sql', import.meta.url),
      'utf8'
    )
  );
  const statement = (sql: string, values: SQLInputValue[] = []): Statement => ({
    bind: (...next) => statement(sql, next as SQLInputValue[]),
    first: async <T>() => (db.prepare(sql).get(...values) as T) ?? null,
    all: async <T>() => ({ results: db.prepare(sql).all(...values) as T[] }),
  });
  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => {
      for (const one of statements) await one.all();
    },
  };
}

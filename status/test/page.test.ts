import assert from 'node:assert/strict';
import { it } from 'node:test';
import type { PublicResults } from '../src/core/types.ts';
import { renderDocument, renderStatus } from '../src/core/view.ts';
import { linesOf } from '../src/core/lines.ts';
import { services } from '../src/core/services.ts';
import { readMemory, readResults, saveRun } from '../src/store.ts';
import worker from '../src/worker.ts';
import {
  DAY,
  down,
  MINUTE,
  START,
  testDatabase,
  URLS,
  World,
} from './helpers.ts';

async function saved(world: World, db = testDatabase()) {
  const report = await world.run();
  await saveRun(db, report, world.now);
  return { db, results: (await readResults(db)) as PublicResults };
}

it('status-page.R1.S1 everything works', async () => {
  const { results } = await saved(new World());
  const html = renderStatus(results, START);
  assert.match(html, /All systems operational/);
  assert.equal(html.match(/>Up</g)?.length, linesOf(services).length);
  for (const project of ['Portfolio', 'agent-kit', 'T3Super']) {
    assert.ok(html.includes(`<h2>${project}</h2>`));
  }
  assert.match(html, /Last check: <time[^>]*>30 Dec, 15:00 UTC/);
});

it('status-page.R1.S3 each project lists the providers it uses', async () => {
  const world = new World();
  world.on(URLS.vercel, () =>
    Response.json({ status: { indicator: 'minor' } })
  );
  const { results } = await saved(world);
  const listed = Object.fromEntries(
    renderStatus(results, START)
      .split('<h2>')
      .slice(1)
      .map((section) => [
        section.split('</h2>')[0],
        [
          ...(section.split('<h3>Providers</h3>')[1] ?? '').matchAll(
            /class="name">([^<]+)<\/span><span class="\w+">(\w+)/g
          ),
        ].map(([, name, state]) => `${name} ${state}`),
      ])
  );
  assert.deepEqual(listed, {
    Portfolio: [
      'GitHub Working',
      'Vercel Degraded',
      'Groq Working',
      'Resend Working',
    ],
    'agent-kit': ['GitHub Working', 'npm Working'],
    T3Super: ['Cloudflare Working', 'Supabase Working'],
  });
});

it('results saved before providers had projects still display', async () => {
  const { results } = await saved(new World());
  for (const provider of results.providers) delete provider.projects;
  assert.match(renderStatus(results, START), /All systems operational/);
});

it('status-page.R1.S2 something is down since its first failure', async () => {
  const world = new World('backup');
  world.on(URLS.chat, down);
  const { results } = await saved(world);
  const html = renderStatus(results, world.now);
  assert.match(html, /Some services are down/);
  assert.match(
    html,
    /AI chat<\/span><span class="bad">Down since <time[^>]*>30 Dec, 15:00 UTC/
  );
});

it('status-page.R2.S1 days before the first check have no data', async () => {
  const { results } = await saved(new World());
  const history = results.history?.['agent-kit-docs'];
  assert.equal(history?.days, `${'n'.repeat(89)}u`);
  assert.equal(history?.uptime, 100);
  assert.match(
    renderStatus(results, START),
    /100% uptime, no data for 89 days/
  );
});

it('status-page.R2 a day with downtime lowers the uptime', async () => {
  const world = new World();
  const db = testDatabase();
  await saved(world, db);
  world.on(URLS.docs, down);
  // The history is rebuilt within the hour
  for (const minutes of [5, 5, 60]) {
    world.now += minutes * MINUTE;
    await saved(world, db);
  }
  // 4 checks; the first failure is not confirmed yet, the next 2 are
  const history = (await readResults(db))?.history?.['agent-kit-docs'];
  assert.equal(history?.uptime, 50);
  assert.ok(history?.days.endsWith('d'));
});

it('status-page.R2.S2 results from 91 days ago are not shown', async () => {
  const world = new World();
  const db = testDatabase();
  await saved(world, db);
  world.now += 89 * DAY;
  assert.match(
    (await saved(world, db)).results.history?.['agent-kit-docs']?.days ?? '',
    /^un+u$/
  );
  world.now += 2 * DAY;
  const { results } = await saved(world, db);
  assert.match(results.history?.['agent-kit-docs']?.days ?? '', /^n+unu$/);
});

it('status-page.R3.S1 old results are never shown as operational', async () => {
  const { results } = await saved(new World());
  const html = renderStatus(results, START + 30 * MINUTE);
  assert.match(html, /These results are out of date/);
  assert.doesNotMatch(html, /All systems operational/);
});

it('status-page.R3 the backup page allows 2 hours', async () => {
  const { results } = await saved(new World('backup'));
  assert.match(renderStatus(results, START + 119 * MINUTE), /operational/);
  assert.match(renderStatus(results, START + 121 * MINUTE), /out of date/);
});

it('status-page.R4 the primary page links to the backup page', () => {
  assert.match(
    renderDocument(null, START),
    /href="https:\/\/razcue\.github\.io\/status\/"/
  );
});

it('status-page.R5.S1 the page and its file hide the technical error', async () => {
  const world = new World();
  world.on(
    URLS.docs,
    () => new Response('secret stack trace', { status: 503 })
  );
  const db = testDatabase();
  await saved(world, db);
  world.now += 5 * MINUTE;
  await saveRun(db, await world.run(), world.now);
  assert.equal(
    (await readMemory(db)).services['agent-kit-docs']?.status,
    'down'
  );

  for (const path of ['/', '/status.json']) {
    const response = await worker.fetch(new Request(`https://x.dev${path}`), {
      DB: db,
    });
    const body = await response.text();
    assert.equal(response.status, 200);
    assert.match(body, /[Dd]own/);
    assert.doesNotMatch(body, /stack trace|HTTP 503|reason/i);
  }
});

it('status-page.R6 names are escaped', async () => {
  const { results } = await saved(new World());
  results.services[0]!.name = '<img src=x onerror=alert(1)>';
  assert.doesNotMatch(renderStatus(results, START), /<img/);
});

it('the Worker answers before the first check and rejects other requests', async () => {
  const env = { DB: testDatabase() };
  const get = (path: string, method = 'GET') =>
    worker.fetch(new Request(`https://x.dev${path}`, { method }), env);
  assert.match(await (await get('/')).text(), /No results yet/);
  assert.equal((await get('/nope')).status, 404);
  assert.equal((await get('/', 'POST')).status, 405);
});

it('status-page.R1.S4 parts share one line, and the alert names the part', async () => {
  const world = new World();
  const db = testDatabase();
  const first = await saved(world, db);
  const names = first.results.services
    .filter(({ project }) => project === 'Portfolio')
    .map(({ name }) => name);
  assert.deepEqual(names, [
    'Website',
    'AI chat',
    'Contact form',
    'GitHub streak',
    'Blog comments',
  ]);

  world.on(`${URLS.home}es/`, down);
  world.now += 5 * MINUTE;
  const since = world.now;
  await saved(world, db);
  world.now += 5 * MINUTE;
  const { results } = await saved(world, db);
  const site = results.services.find(({ name }) => name === 'Website');
  assert.equal(site?.status, 'down');
  assert.equal(site?.since, since);
  assert.ok(results.history?.[site?.id ?? '']?.days.endsWith('d'));
  assert.match(world.emails()[0] ?? '', /DOWN: Portfolio, Website \(Spanish\)/);
  // Half of the page's checks passed, but the worst part speaks for the line
  assert.ok((results.history?.[site?.id ?? '']?.uptime ?? 100) < 70);
});

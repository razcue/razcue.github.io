import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { it } from 'node:test';
import {
  contactForm,
  emailDelivery,
  formEmail,
  npmPackage,
  page,
  plugin,
  providerStatus,
  signedInFunction,
  supabaseDatabase,
} from '../src/core/checks.ts';
import { SCHEDULES, TURNS_PER_RUN } from '../src/core/config.ts';
import { providers, services } from '../src/core/services.ts';
import { down, HOUR, MINUTE, START, statusOf, URLS, World } from './helpers.ts';
import { testDatabase } from './helpers.ts';
import { readMemory, readResults, saveRun } from '../src/store.ts';

it('status-checks.R1.S1 a healthy page is recorded as up', async () => {
  const world = new World();
  const db = testDatabase();
  const report = await world.run();
  await saveRun(db, report, world.now);
  const saved = await readResults(db);
  const site = saved?.services.find(({ id }) => id === 'portfolio-en');
  assert.equal(site?.status, 'up');
  assert.equal(saved?.checkedAt, START);
});

it('status-checks.R1.S2 the chat is not asked again after 55 minutes', async () => {
  const world = new World();
  await world.run();
  assert.equal(world.calls(URLS.chat).length, 1);
  const report = await world.runAfter(55 * MINUTE);
  assert.equal(world.calls(URLS.chat).length, 0);
  assert.equal(statusOf(report, 'portfolio-chat'), 'up');
  await world.runAfter(5 * MINUTE);
  assert.equal(world.calls(URLS.chat).length, 1);
});

it('status-checks.R1.S3 one broken check does not stop the rest', async () => {
  const world = new World();
  world.on(URLS.game, () => new Error('getaddrinfo ENOTFOUND'));
  const report = await world.run();
  assert.equal(report.samples.length, services.length);
  assert.equal(world.memory.services['t3super-site']?.failures, 1);
  assert.equal(statusOf(report, 'agent-kit-docs'), 'up');
});

it('status-checks.R2.S1 the backup checks everything without Cloudflare', async () => {
  const world = new World('backup');
  world.on('https://status.razcue-dev.workers.dev/', () => new Error('down'));
  const report = await world.run();
  assert.equal(report.samples.length, services.length);
  assert.equal(report.results.monitor, 'backup');
  assert.ok(report.results.services.every(({ status }) => status === 'up'));
});

it('status-checks.R2.S2 the first run sends no recovery message', async () => {
  const world = new World('backup');
  const report = await world.run();
  assert.ok(report.results.services.every(({ status }) => status === 'up'));
  assert.deepEqual(world.messages(), []);
});

it('status-checks.R3.S1 a single failure is ignored', async () => {
  const world = new World();
  await world.run();
  const works = world.routes.get(URLS.docs)!;
  world.on(URLS.docs, down);
  const failed = await world.runAfter(5 * MINUTE);
  assert.equal(statusOf(failed, 'agent-kit-docs'), 'up');
  world.on(URLS.docs, works);
  const passed = await world.runAfter(5 * MINUTE);
  assert.equal(statusOf(passed, 'agent-kit-docs'), 'up');
  assert.deepEqual(world.messages(), []);
});

it('status-checks.R3.S2 two failures in a row mark it as down', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.docs, down);
  await world.runAfter(5 * MINUTE);
  const report = await world.runAfter(5 * MINUTE);
  assert.equal(statusOf(report, 'agent-kit-docs'), 'down');
});

it('status-checks.R3.S3 the backup confirms after 2 minutes in the same run', async () => {
  const world = new World('backup');
  world.on(URLS.docs, down);
  const report = await world.run();
  assert.deepEqual(world.sleeps, [2 * MINUTE]);
  assert.equal(world.calls(URLS.docs).length, 2);
  assert.equal(world.calls(URLS.home).length, 1);
  assert.equal(statusOf(report, 'agent-kit-docs'), 'down');
});

it('status-checks.R3.S3 a failure that passes on the second try is not down', async () => {
  const world = new World('backup');
  const works = world.routes.get(URLS.docs)!;
  world.on(URLS.docs, down);
  world.onSleep = () => world.on(URLS.docs, works);
  const report = await world.run();
  assert.equal(statusOf(report, 'agent-kit-docs'), 'up');
  assert.deepEqual(world.messages(), []);
});

it('status-checks.R4.S1 wrong content fails', async () => {
  const world = new World();
  world.on(URLS.docs, () => new Response('<h1>Parked domain</h1>'));
  assert.deepEqual(await page(URLS.docs, 'agent-kit')(world.context()), {
    outcome: 'failed',
    reason: 'unexpected content',
  });
});

it('status-checks.R4.S2 a page that never answers times out', async () => {
  const world = new World();
  world.on(URLS.docs, () => 'hang');
  const result = await page(URLS.docs, 'agent-kit')(world.context(20));
  assert.deepEqual(result, { outcome: 'failed', reason: 'timeout' });
});

it('status-checks.R4.S2 the page timeout is 10 seconds', async (t) => {
  const timeout = t.mock.method(AbortSignal, 'timeout');
  const world = new World();
  await page(URLS.docs, 'agent-kit')(world.context());
  assert.deepEqual(timeout.mock.calls[0]?.arguments, [10_000]);
});

it('status-checks.R5.S1 a real chat answer passes', async () => {
  const world = new World();
  const report = await world.run();
  assert.equal(statusOf(report, 'portfolio-chat'), 'up');
  const [question] = world.calls(URLS.chat);
  assert.equal(question?.headers.origin, 'https://razcue.github.io');
});

it('status-checks.R5.S2 a canned apology with a 200 fails', async () => {
  const world = new World();
  world.on(URLS.chat, () =>
    Response.json({ reply: 'Sorry, I could not generate a response.' })
  );
  await world.run();
  await world.runAfter(HOUR);
  assert.equal(world.memory.services['portfolio-chat']?.status, 'down');
  assert.match(world.emails()[0] ?? '', /Reason: no real answer/);
});

it('status-checks.R5.S3 a rate-limited chat keeps its last result', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.chat, () => Response.json({}, { status: 429 }));
  await world.runAfter(HOUR);
  const report = await world.runAfter(HOUR);
  assert.equal(statusOf(report, 'portfolio-chat'), 'up');
  assert.ok(
    !report.samples.some(({ service }) => service === 'portfolio-chat')
  );
  assert.deepEqual(world.messages(), []);
});

it('status-checks.R6.S1 the contact check sends an empty form', async () => {
  const world = new World();
  const result = await contactForm(URLS.contact)(world.context());
  assert.deepEqual(result, { outcome: 'ok' });
  assert.deepEqual(world.calls(URLS.contact)[0]?.body, {});
});

it('status-checks.R6.S2 a broken contact API fails', async () => {
  const world = new World();
  world.on(URLS.contact, down);
  assert.deepEqual(await contactForm(URLS.contact)(world.context()), {
    outcome: 'failed',
    reason: 'HTTP 500',
  });
});

it('status-checks.R7.S1 a major incident is an outage', async () => {
  const world = new World();
  const expected = { none: 'working', minor: 'degraded', major: 'outage' };
  for (const [indicator, status] of Object.entries(expected)) {
    world.on(URLS.vercel, () => Response.json({ status: { indicator } }));
    assert.equal(await providerStatus(world.context(), URLS.vercel), status);
  }
});

it('status-checks.R7.S2 an unreachable feed is unknown, not an outage', async () => {
  const world = new World();
  for (const reply of [
    () => new Error('offline'),
    down,
    () => new Response('<html>'),
  ]) {
    world.on(URLS.groq, reply);
    assert.equal(await providerStatus(world.context(), URLS.groq), 'unknown');
  }
});

it('status-checks.R8.S1 the busiest run stays under 45 requests', async () => {
  const world = new World();
  for (const url of [URLS.home, URLS.docs, URLS.game, URLS.chat]) {
    world.on(url, down);
  }
  await world.run();
  await world.runAfter(HOUR);
  assert.equal(world.messages().length, 2);
  assert.ok(world.requests.length <= 45, `${world.requests.length} requests`);
});

const reply =
  (body: unknown, status = 200) =>
  () =>
    Response.json(body, { status });

it('status-checks.R3.S4 a failure is confirmed on the next run, however seldom it is checked', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.chat, down);
  await world.runAfter(HOUR);
  const report = await world.runAfter(5 * MINUTE);
  assert.equal(statusOf(report, 'portfolio-chat'), 'down');
  // Once down, it goes back to its own pace
  await world.runAfter(5 * MINUTE);
  assert.equal(world.calls(URLS.chat).length, 0);
});

it('status-checks.R9.S1 a delivered test email passes and reaches nobody', async () => {
  const world = new World();
  assert.deepEqual(await emailDelivery(world.context()), { outcome: 'ok' });
  const [sent] = world.calls(URLS.testEmail);
  assert.equal(sent?.body.to, 'delivered+status@resend.dev');
});

for (const [name, sent, seen, reason] of [
  ['bounced', { id: 'test-1' }, { last_event: 'bounced' }, /was bounced/],
  [
    'never delivered',
    { id: 'test-1' },
    { last_event: 'sent' },
    /not delivered/,
  ],
] as const) {
  it(`status-checks.R9.S2 a test email that is ${name} fails`, async () => {
    const world = new World();
    world.on(URLS.testEmail, reply(sent));
    world.on(URLS.sentEmail, reply(seen));
    const result = await emailDelivery(world.context());
    assert.equal(result.outcome, 'failed');
    assert.match(result.outcome === 'failed' ? result.reason : '', reason);
  });
}

it('status-checks.R9.S3 a used up quota fails, a busy moment does not', async () => {
  const world = new World();
  world.on(URLS.testEmail, reply({ name: 'daily_quota_exceeded' }, 429));
  assert.deepEqual(await emailDelivery(world.context()), {
    outcome: 'failed',
    reason: 'the sending quota is used up',
  });
  world.on(URLS.testEmail, reply({ name: 'rate_limit_exceeded' }, 429));
  assert.equal((await emailDelivery(world.context())).outcome, 'skipped');
});

it('status-checks.R9 a refused email fails and a send-only key still passes', async () => {
  const world = new World();
  world.on(URLS.sentEmail, reply({ name: 'restricted_api_key' }, 401));
  assert.equal((await emailDelivery(world.context())).outcome, 'ok');
  world.on(URLS.testEmail, reply({ name: 'validation_error' }, 401));
  assert.equal((await emailDelivery(world.context())).outcome, 'failed');
  const withoutKey = { ...world.context(), resendKey: undefined };
  assert.equal((await emailDelivery(withoutKey)).outcome, 'skipped');
});

it('status-checks.R9 the delivery check uses at most 8 emails a day', () => {
  const { every } = services.find(
    ({ id }) => id === 'portfolio-email-delivery'
  )!;
  assert.ok((24 * 60) / every.primary + (24 * 60) / every.backup <= 8);
});

it('status-checks.R6.S3 the form reports that its email key stopped working', async () => {
  const world = new World();
  const check = formEmail(URLS.contact);
  assert.equal((await check(world.context())).outcome, 'ok');
  world.on(URLS.contact, reply({ email: 'failing' }));
  assert.equal((await check(world.context())).outcome, 'failed');
  world.on(URLS.contact, reply({ email: 'unknown' }));
  assert.equal((await check(world.context())).outcome, 'skipped');
});

const database = supabaseDatabase(
  URLS.database.split('/rest')[0]!,
  'public-key',
  'profiles'
);

it('status-checks.R10.S1 a refusal from Postgres proves that the database works', async () => {
  const world = new World();
  assert.deepEqual(await database(world.context()), { outcome: 'ok' });
});

it('status-checks.R10.S2 a paused project, a rejected key or no database fails', async () => {
  const world = new World();
  world.on(URLS.database, reply({}, 540));
  assert.deepEqual(await database(world.context()), {
    outcome: 'failed',
    reason: 'the Supabase project is paused',
  });
  for (const broken of [
    reply({ message: 'Invalid API key' }, 401),
    reply({ code: 'PGRST001' }, 503),
    () => new Error('getaddrinfo ENOTFOUND'),
  ]) {
    world.on(URLS.database, broken);
    assert.equal((await database(world.context())).outcome, 'failed');
  }
});

it('status-checks.R11.S1 online play passes only when its own function answers', async () => {
  const world = new World();
  const online = signedInFunction(URLS.online);
  assert.equal((await online(world.context())).outcome, 'ok');
  for (const broken of [
    reply({ code: 'NOT_FOUND', message: 'not found' }, 404),
    reply({ message: 'Invalid JWT' }, 401),
    down,
  ]) {
    world.on(URLS.online, broken);
    assert.equal((await online(world.context())).outcome, 'failed');
  }
});

it('status-checks.R12.S1 slow checks take turns and none is forgotten', async () => {
  const world = new World();
  await world.run();
  const everyRun = services.filter(({ every }) => every.primary === 0).length;
  const seen = new Map<string, number>();
  for (let run = 0; run < 12; run += 1) {
    await world.runAfter(5 * MINUTE);
    const checked = new Set(world.requests.map(({ url }) => url));
    // At most 4 turns, some with a second or third request, and the other monitor
    assert.ok(checked.size <= everyRun + TURNS_PER_RUN + 5);
    for (const url of checked) seen.set(url, (seen.get(url) ?? 0) + 1);
  }
  for (const { url } of providers) assert.ok((seen.get(url) ?? 0) >= 3, url);
  assert.ok((seen.get(URLS.database) ?? 0) >= 3);
  assert.equal(seen.get(URLS.chat), 1);
});

it('status-checks.R12.S2 the history is rebuilt hourly or on a change', async () => {
  const world = new World();
  const db = testDatabase();
  const run = async (ms: number) => {
    world.now += ms;
    await saveRun(db, await world.run(), world.now);
    const { historyAt } = await readMemory(db);
    world.memory.historyAt = historyAt;
    return historyAt;
  };
  assert.equal(await run(0), START);
  assert.equal(await run(5 * MINUTE), START);
  assert.equal(await run(55 * MINUTE), START + HOUR);
  world.on(URLS.docs, down);
  assert.equal(await run(5 * MINUTE), START + HOUR);
  assert.equal(await run(5 * MINUTE), world.now);
});

it('status-checks.R4.S3 comments that Giscus cannot read fail', async () => {
  const world = new World();
  const comments = services.find(({ id }) => id === 'portfolio-comments')!;
  assert.equal((await comments.check(world.context())).outcome, 'ok');
  world.on(URLS.comments, () =>
    Response.json({ error: 'Discussion not found' }, { status: 404 })
  );
  assert.equal((await comments.check(world.context())).outcome, 'failed');
});

it('status-checks.R13.S1 the npm package needs a version and its file', async () => {
  const world = new World();
  const check = npmPackage('@razcue/agent-kit');
  assert.deepEqual(await check(world.context()), { outcome: 'ok' });
  assert.equal(world.calls(URLS.npmFile)[0]?.method, 'HEAD');
  world.on(URLS.npmFile, () => new Response('', { status: 404 }));
  assert.deepEqual(await check(world.context()), {
    outcome: 'failed',
    reason: 'its file cannot be downloaded (HTTP 404)',
  });
  for (const broken of [reply({}), down]) {
    world.on(URLS.npm, broken);
    assert.equal((await check(world.context())).outcome, 'failed');
  }
});

it('status-checks.R14.S1 the plugin can be installed from its repository', async () => {
  const world = new World();
  const check = plugin('razcue/agent-kit', 'agent-kit');
  assert.deepEqual(await check(world.context()), { outcome: 'ok' });
});

for (const [name, url, broken] of [
  ['a private repository', URLS.clone, reply({}, 401)],
  ['an invalid marketplace', URLS.marketplace, () => new Response('{"plug')],
  ['a plugin that is not listed', URLS.marketplace, reply({ plugins: [] })],
  ['a renamed folder', URLS.manifest, () => new Response('', { status: 404 })],
] as const) {
  it(`status-checks.R14.S2 ${name} fails`, async () => {
    const world = new World();
    world.on(url, broken);
    const check = plugin('razcue/agent-kit', 'agent-kit');
    assert.equal((await check(world.context())).outcome, 'failed');
  });
}

it('status-checks.R12.S3 the three runs share nothing and cover everything', async () => {
  const world = new World();
  const first = await world.run({ share: 'first' });
  const turns = await world.runAfter(2 * MINUTE, { share: 'turns' });
  for (const { url } of providers) assert.equal(world.calls(url).length, 1);
  const second = await world.runAfter(2 * MINUTE, { share: 'second' });
  const ids = (report: typeof first) => report.samples.map((s) => s.service);
  assert.deepEqual(
    [...ids(first), ...ids(turns), ...ids(second)].sort(),
    services.map(({ id }) => id).sort()
  );
  assert.ok(Math.abs(ids(first).length - ids(second).length) <= 1);
  assert.ok(second.results.services.every(({ status }) => status === 'up'));
  assert.equal(world.memory.peer?.status, 'up');
});

it('status-checks.R12.S3 only the run with turns reads providers and the backup', async () => {
  for (const share of ['first', 'second'] as const) {
    const world = new World();
    const report = await world.run({ share });
    assert.equal(world.requests.length, report.samples.length);
  }
});

it('status-checks.R12.S3 a failure is confirmed by the next run of its share', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.docs, down);
  const first = await world.runAfter(5 * MINUTE, { share: 'first' });
  const turns = await world.runAfter(2 * MINUTE, { share: 'turns' });
  const second = await world.runAfter(2 * MINUTE, { share: 'second' });
  for (const report of [first, turns, second])
    assert.equal(statusOf(report, 'agent-kit-docs'), 'up');
  await world.runAfter(MINUTE, { share: 'first' });
  await world.runAfter(4 * MINUTE, { share: 'second' });
  assert.equal(world.memory.services['agent-kit-docs']?.status, 'down');
});

it('the Worker has exactly the schedules that the shares expect', () => {
  const config = readFileSync(
    new URL('../wrangler.jsonc', import.meta.url),
    'utf8'
  );
  const crons = /"crons": (\[[^\]]*\])/.exec(config)?.[1] ?? '[]';
  assert.deepEqual(JSON.parse(crons).sort(), Object.keys(SCHEDULES).sort());
});

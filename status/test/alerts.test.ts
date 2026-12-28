import assert from 'node:assert/strict';
import { it } from 'node:test';
import {
  DAY,
  down,
  HOUR,
  MINUTE,
  SECRETS,
  START,
  URLS,
  World,
} from './helpers.ts';

const minor = (indicator: string) => () =>
  Response.json({ status: { indicator } });

// Up, then down since START + 5 minutes, with the alert sent at + 10 minutes
async function docsDown(world = new World()) {
  await world.run();
  world.on(URLS.docs, down);
  await world.runAfter(5 * MINUTE);
  await world.runAfter(5 * MINUTE);
  return world;
}

it('status-alerts.R1.S1 one alert names the service, reason and Havana time', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.chat, () => new Response('', { status: 502 }));
  await world.runAfter(HOUR);
  await world.runAfter(HOUR);
  assert.equal(world.telegrams().length, 1);
  const text = world.telegrams()[0] ?? '';
  assert.match(text, /DOWN: Portfolio, AI chat/);
  assert.match(text, /Reason: HTTP 502/);
  assert.match(text, /Since: 30 Dec 2026, 11:00 \(Havana\)/);
  assert.match(text, /Status page: https:\/\/status\.razcue-dev\.workers\.dev/);
});

it('status-alerts.R1.S2 services that fail together share one message', async () => {
  const world = new World();
  await world.run();
  for (const url of [URLS.home, URLS.docs, URLS.game]) world.on(url, down);
  await world.runAfter(5 * MINUTE);
  await world.runAfter(5 * MINUTE);
  assert.equal(world.emails().length, 1);
  assert.equal(world.emails()[0]?.match(/^DOWN: /gm)?.length, 3);
  assert.equal(world.calls(URLS.email)[0]?.body.subject, '[Status] 3 down');
});

it('status-alerts.R1.S3 no new message while it is still down', async () => {
  const world = await docsDown();
  assert.equal(world.messages().length, 2);
  await world.runAfter(5 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R2.S1 the alert goes to email and Telegram', async () => {
  const world = await docsDown();
  assert.equal(world.emails().length, 1);
  assert.equal(world.telegrams().length, 1);
  assert.equal(world.calls(URLS.email)[0]?.body.to, SECRETS.ALERT_EMAIL);
  assert.equal(
    world.calls(URLS.telegram)[0]?.body.chat_id,
    SECRETS.TELEGRAM_CHAT_ID
  );
});

for (const [id, broken, working] of [
  ['status-alerts.R2.S2 Telegram fails', 'telegram', 'email'],
  ['status-alerts.R2.S3 the email quota is used up', 'email', 'telegram'],
] as const) {
  it(`${id}: the other channel sends and it is retried`, async () => {
    const world = new World();
    const works = world.routes.get(URLS[broken])!;
    world.on(URLS[broken], () => new Response('', { status: 429 }));
    const report = await docsDown(world).then(() => world.memory);
    assert.equal(world.calls(URLS[working]).length, 1);
    assert.equal(report.outbox[broken].length, 1);

    world.on(URLS[broken], works);
    await world.runAfter(5 * MINUTE);
    assert.equal(world.calls(URLS[working]).length, 0);
    assert.match(
      String(world.calls(URLS[broken])[0]?.body.text),
      /DOWN: agent-kit, Documentation/
    );
    await world.runAfter(5 * MINUTE);
    assert.deepEqual(world.messages(), []);
  });
}

it('status-alerts.R2 a run where no channel works is reported as undelivered', async () => {
  const world = new World('backup');
  world.on(URLS.docs, down);
  world.on(URLS.email, down);
  world.on(URLS.telegram, () => new Error('offline'));
  assert.equal((await world.run()).delivered, false);
});

it('status-alerts.R3.S1 a recovery says how long it was down', async () => {
  const world = new World();
  const works = world.routes.get(URLS.docs)!;
  await docsDown(world);
  world.on(URLS.docs, works);
  // Down since + 5 minutes; this run is at + 45
  await world.runAfter(35 * MINUTE);
  assert.equal(world.emails().length, 1);
  assert.match(
    world.emails()[0] ?? '',
    /UP AGAIN: agent-kit, Documentation, after 40 minutes\./
  );
});

it('status-alerts.R3.S2 no recovery message for a failure that was never reported', async () => {
  const world = new World();
  const works = world.routes.get(URLS.docs)!;
  await world.run();
  world.on(URLS.docs, down);
  await world.runAfter(5 * MINUTE);
  world.on(URLS.docs, works);
  await world.runAfter(5 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R4.S1 one reminder every 24 hours', async () => {
  const world = await docsDown();
  await world.runAfter(DAY - 5 * MINUTE);
  assert.deepEqual(world.messages(), []);
  await world.runAfter(5 * MINUTE);
  assert.equal(world.emails().length, 1);
  assert.match(
    world.emails()[0] ?? '',
    /STILL DOWN: agent-kit, Documentation, for 1 day\./
  );
  await world.runAfter(5 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R5.S1 the backup is 2 hours and 5 minutes old', async () => {
  const world = new World();
  await world.run();
  world.peerCheckedAt = () => START;
  await world.runAfter(2 * HOUR + 5 * MINUTE);
  assert.equal(world.emails().length, 1);
  assert.match(world.emails()[0] ?? '', /DOWN: Backup monitor/);
  assert.match(world.emails()[0] ?? '', /it stopped checking/);
  await world.runAfter(5 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R5.S1 a backup that never published is noticed too', async () => {
  const world = new World();
  world.peerCheckedAt = () => Number.NaN;
  await world.run();
  assert.deepEqual(world.messages(), []);
  await world.runAfter(2 * HOUR + 5 * MINUTE);
  assert.match(world.emails()[0] ?? '', /DOWN: Backup monitor/);
});

it('status-alerts.R5.S2 the backup is 1 hour and 55 minutes old', async () => {
  const world = new World();
  await world.run();
  world.peerCheckedAt = () => START;
  await world.runAfter(HOUR + 55 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R6.S1 the primary page does not load', async () => {
  const world = new World('backup');
  world.on('https://status.razcue-dev.workers.dev/', down);
  await world.run();
  assert.deepEqual(world.sleeps, [2 * MINUTE]);
  assert.equal(world.emails().length, 1);
  const text = world.emails()[0] ?? '';
  assert.match(text, /DOWN: Primary status page/);
  assert.match(text, /the page does not load \(HTTP 500\)/);
  assert.match(text, /Status page: https:\/\/razcue\.github\.io\/status\//);
});

it('status-alerts.R6.S2 the primary page loads with old results', async () => {
  const world = new World('backup');
  await world.run();
  const last = world.now + 10 * MINUTE;
  world.peerCheckedAt = () => last;
  await world.runAfter(30 * MINUTE);
  assert.match(world.emails()[0] ?? '', /it stopped checking: no new results/);
});

it('status-alerts.R6 results 15 minutes old are still fine', async () => {
  const world = new World('backup');
  world.peerCheckedAt = () => world.now - 15 * MINUTE;
  await world.run();
  assert.deepEqual(world.messages(), []);
});

// Monday 4 January 2027, 09:00 in Havana
const MONDAY = Date.parse('2027-01-04T14:00:00Z');

for (const kind of ['primary', 'backup'] as const) {
  it(`status-alerts.R7.S1 the ${kind} sends "all OK" after a quiet week`, async () => {
    const world = new World(kind);
    await world.run();
    world.now = MONDAY - 5 * MINUTE;
    await world.run();
    assert.deepEqual(world.messages(), []);
    world.now = MONDAY;
    await world.run();
    assert.equal(world.emails().length, 1);
    assert.equal(world.telegrams().length, 1);
    assert.match(
      world.emails()[0] ?? '',
      /All OK: nothing went down this week/
    );
  });
}

it('status-alerts.R7.S2 a late Monday run sends the summary once', async () => {
  const world = new World('backup');
  await world.run();
  world.now = MONDAY + 80 * MINUTE;
  await world.run();
  assert.equal(world.emails().length, 1);
  await world.runAfter(30 * MINUTE);
  assert.deepEqual(world.messages(), []);
});

it('status-alerts.R7 the summary lists the outages of the week', async () => {
  const world = new World();
  const works = world.routes.get(URLS.docs)!;
  await docsDown(world);
  world.on(URLS.docs, works);
  await world.runAfter(35 * MINUTE);
  world.now = MONDAY;
  await world.run();
  assert.match(
    world.emails()[0] ?? '',
    /agent-kit, Documentation: down 1 time, 40 minutes in total\./
  );
});

it('status-alerts.R7 Monday 09:00 follows Havana when its clocks change', async () => {
  const world = new World();
  world.now = Date.parse('2027-06-04T12:00:00Z');
  await world.run();
  // 09:00 in Havana is 13:00 UTC in summer
  world.now = Date.parse('2027-06-07T12:55:00Z');
  await world.run();
  assert.deepEqual(world.messages(), []);
  await world.runAfter(5 * MINUTE);
  assert.equal(world.emails().length, 1);
});

it('status-alerts.R8.S1 degraded service alone sends nothing', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.vercel, minor('minor'));
  let report = await world.runAfter(HOUR);
  for (let run = 0; run < 3; run += 1) {
    assert.deepEqual(world.messages(), []);
    report = await world.runAfter(5 * MINUTE);
  }
  assert.deepEqual(world.messages(), []);
  const vercel = report.results.providers.find(({ name }) => name === 'Vercel');
  assert.equal(vercel?.status, 'degraded');
});

it('status-alerts.R8.S3 a provider outage is sent once, then its end', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.vercel, minor('major'));
  const texts: string[] = [];
  const quarterOfAnHour = async () => {
    for (let run = 0; run < 4; run += 1) {
      await world.runAfter(5 * MINUTE);
      texts.push(...world.emails());
      assert.equal(world.emails().length, world.telegrams().length);
    }
  };
  await quarterOfAnHour();
  await quarterOfAnHour();
  assert.equal(texts.length, 1);
  assert.match(
    texts[0] ?? '',
    /DOWN: Vercel, provider of Portfolio\nReason: its status page reports an outage/
  );
  // Unreachable is not the end of the outage
  world.on(URLS.vercel, () => new Error('offline'));
  await quarterOfAnHour();
  assert.equal(texts.length, 1);
  world.on(URLS.vercel, minor('minor'));
  await quarterOfAnHour();
  assert.equal(texts.length, 2);
  assert.match(texts[1] ?? '', /UP AGAIN: Vercel, provider of Portfolio/);
});

it('status-alerts.R8.S2 a related provider incident is named in the alert', async () => {
  const world = new World();
  await world.run();
  world.on(URLS.groq, minor('critical'));
  world.on(URLS.chat, down);
  await world.runAfter(HOUR);
  await world.runAfter(HOUR);
  assert.match(world.emails()[0] ?? '', /Groq reports an outage\./);
});

it('status-alerts.R9.S1 no secret or address reaches the public results', async () => {
  const world = await docsDown();
  const report = await world.runAfter(5 * MINUTE);
  const shown = JSON.stringify([report.results, world.memory]);
  for (const secret of Object.values(SECRETS)) {
    assert.ok(!shown.includes(secret));
  }
});

it('status-alerts.R9.S2 without the Telegram token the email says so', async () => {
  const world = new World('backup');
  world.on(URLS.docs, down);
  const report = await world.run({
    secrets: { ...SECRETS, TELEGRAM_BOT_TOKEN: undefined },
  });
  assert.equal(world.emails().length, 1);
  assert.match(world.emails()[0] ?? '', /Telegram is not configured\./);
  assert.equal(report.delivered, true);
});

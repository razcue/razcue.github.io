import { createChannels, type Secrets } from '../channels/channels.ts';
import { deliver } from '../channels/deliver.ts';
import { providerStatus } from './checks.ts';
import {
  BACKUP_URL,
  CONFIRM_DELAY_MS,
  PEER_EVERY,
  PRIMARY_URL,
  PROVIDER_EVERY,
  TURNS_PER_RUN,
} from './config.ts';
import { alertName, lineState, linesOf, type Line } from './lines.ts';
import { eventsMessage, providerNote, weeklyMessage } from './messages.ts';
import { checkPeer } from './peer.ts';
import { applyResult, type Change } from './rules.ts';
import { weekKey } from './time.ts';
import type {
  CheckContext,
  CheckResult,
  Memory,
  Message,
  MonitorKind,
  Provider,
  PublicResults,
  Service,
  ServiceEvent,
  ServiceState,
  Share,
} from './types.ts';

// Cloudflare allows 6 open connections per run; waiting ones would time out
const PARALLEL = 5;
// Schedules drift by some seconds
const DUE_TOLERANCE_MS = 60_000;

export interface RunOptions {
  kind: MonitorKind;
  memory: Memory;
  services: Service[];
  providers: Provider[];
  secrets: Secrets;
  fetch: typeof fetch;
  now: () => number;
  // Only the backup confirms a failure in the same run
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
  // Everything if it's missing
  share?: Share;
  wait?: (ms: number) => Promise<void>;
}

export interface RunReport {
  memory: Memory;
  results: PublicResults;
  lines: Line[];
  // One entry per service checked in this run, for the daily totals
  samples: { service: string; up: boolean }[];
  // Something went down or recovered
  changed: boolean;
  delivered: boolean;
}

export const emptyMemory = (): Memory => ({
  services: {},
  providers: {},
  outbox: { email: [], telegram: [] },
});

async function mapInPool<T, R>(
  items: T[],
  work: (item: T) => Promise<R>
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  const queue = items.entries();
  await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
      for (const [index, item] of queue) results[index] = await work(item);
    })
  );
  return results;
}

export async function runMonitor(options: RunOptions): Promise<RunReport> {
  const { kind, services, providers, now, sleep, share } = options;
  const context: CheckContext = {
    fetch: options.fetch,
    timeoutMs: options.timeoutMs,
    resendKey: options.secrets.RESEND_API_KEY,
    wait: options.wait ?? ((ms) => new Promise((done) => setTimeout(done, ms))),
  };
  const memory = structuredClone(options.memory);
  const ownUrl = kind === 'primary' ? PRIMARY_URL : BACKUP_URL;
  const startedAt = now();

  const changes: {
    change: Exclude<Change, null>;
    name: string;
    id: string;
    reason?: string;
    since: number;
    at: number;
    providers: string[];
  }[] = [];

  const record = (
    target: { id: string; name: string; providers: string[] },
    before: ServiceState | undefined,
    result: CheckResult,
    failuresToBeDown?: number
  ): ServiceState => {
    const at = now();
    const { state, change } = applyResult(before, result, at, failuresToBeDown);
    if (change) {
      changes.push({
        change,
        ...target,
        reason: result.outcome === 'failed' ? result.reason : undefined,
        // A recovery reports how long the service was down
        since: change === 'recovered' ? (before?.since ?? at) : state.since,
        at,
      });
    }
    return state;
  };

  // 1. Services that are due
  const checked = new Set<string>();
  const checkServices = (list: Service[]) =>
    mapInPool(list, async (service) => {
      let result: CheckResult;
      try {
        result = await service.check(context);
      } catch {
        result = { outcome: 'failed', reason: 'check error' };
      }
      memory.services[service.id] = record(
        {
          id: service.id,
          name: alertName(service),
          providers: service.providers,
        },
        memory.services[service.id],
        result
      );
      if (result.outcome !== 'skipped') checked.add(service.id);
    });

  const isDue = (state: ServiceState | undefined, minutes: number) =>
    state === undefined ||
    // A failure is confirmed on the next run, however seldom it's checked
    (state.status !== 'down' && state.failures > 0) ||
    startedAt - state.checkedAt >= minutes * 60_000 - DUE_TOLERANCE_MS;

  const providerStates = (memory.providerStates ??= {});
  const waiting = (
    share === 'first' || share === 'second'
      ? []
      : [
          ...services
            .filter(({ every }) => every[kind] > 0)
            .map(({ id, every }) => ({
              id,
              state: memory.services[id],
              every: every[kind],
            })),
          ...providers.map(({ id }) => ({
            id,
            state: providerStates[id],
            every: PROVIDER_EVERY[kind],
          })),
        ]
  ).filter(({ state, every }) => isDue(state, every));
  // New ones and failures to confirm never wait for a turn
  const urgent = waiting.filter(({ state }) => isDue(state, Infinity));
  const turns = waiting
    .filter((item) => !urgent.includes(item))
    .sort((a, b) => (a.state?.checkedAt ?? 0) - (b.state?.checkedAt ?? 0))
    .slice(0, kind === 'primary' ? TURNS_PER_RUN : undefined);
  const chosen = new Set([...urgent, ...turns].map(({ id }) => id));

  // Alternating shares the services of every run evenly
  const steady = services
    .filter(({ every }) => every[kind] === 0)
    .filter(
      (_, index) =>
        share === undefined || share === (index % 2 === 0 ? 'first' : 'second')
    );
  await checkServices([
    ...steady,
    ...services.filter(({ id }) => chosen.has(id)),
  ]);

  // 2. The other monitor
  const peerTarget = {
    id: 'peer',
    name: kind === 'primary' ? 'Backup monitor' : 'Primary status page',
    providers: [kind === 'primary' ? 'github' : 'cloudflare'],
  };
  const watchPeer = async () => {
    const { result, seenAt } = await checkPeer(
      kind,
      context,
      now(),
      memory.peerSeenAt
    );
    memory.peerSeenAt = seenAt;
    memory.peer = record(
      peerTarget,
      memory.peer,
      result,
      // Its age already proves that it stopped
      kind === 'primary' ? 1 : undefined
    );
  };
  if (
    (share === undefined || share === 'turns') &&
    isDue(memory.peer, PEER_EVERY[kind])
  )
    await watchPeer();

  // 3. The backup runs too seldom to wait for its next run to confirm
  if (sleep) {
    const unconfirmed = (state?: ServiceState) =>
      state !== undefined && state.status !== 'down' && state.failures > 0;
    const again = services.filter(({ id }) => unconfirmed(memory.services[id]));
    const peerAgain = unconfirmed(memory.peer);
    if (again.length > 0 || peerAgain) {
      await sleep(CONFIRM_DELAY_MS);
      await checkServices(again);
      if (peerAgain) await watchPeer();
    }
  }

  // 4. Providers
  // Those of a service that just went down are read now, to name them
  const related = new Set(
    changes
      .filter(({ change }) => change === 'down')
      .flatMap((entry) => entry.providers)
  );
  const projectsOf = (provider: string) => [
    ...new Set(
      services
        .filter((service) => service.providers.includes(provider))
        .map(({ project }) => project)
    ),
  ];
  const providerName = ({ id, name }: Provider) =>
    `${name}, provider of ${projectsOf(id).join(' and ')}`;
  await mapInPool(
    providers.filter(({ id }) => chosen.has(id) || related.has(id)),
    async (provider) => {
      const { id, url } = provider;
      const status = await providerStatus(context, url);
      memory.providers[id] = status;
      const result: CheckResult =
        status === 'outage'
          ? { outcome: 'failed', reason: 'its status page reports an outage' }
          : { outcome: status === 'unknown' ? 'skipped' : 'ok' };
      providerStates[id] = record(
        { id: `provider-${id}`, name: providerName(provider), providers: [] },
        providerStates[id],
        result,
        // It's their own statement: there is nothing to confirm
        1
      );
    }
  );

  // 5. Messages
  const fresh: Message[] = [];
  const nameOf = new Map(providers.map(({ id, name }) => [id, name]));
  const events: ServiceEvent[] = changes.map((entry) => ({
    kind: entry.change,
    name: entry.name,
    since: entry.since,
    at: entry.at,
    reason: entry.reason,
    notes: entry.providers.flatMap((id) =>
      providerNote(nameOf.get(id) ?? id, memory.providers[id] ?? 'unknown')
    ),
  }));
  if (events.length > 0) fresh.push(eventsMessage(events, kind, ownUrl));

  const key = weekKey(startedAt);
  const week = memory.week ?? { key, outages: {} };
  for (const { change, id, name, since, at } of changes) {
    if (change === 'reminder') continue;
    const log = (week.outages[id] ??= { name, count: 0, ms: 0 });
    if (change === 'down') log.count += 1;
    // Down since last week: it was counted then, but it still belongs here
    else {
      log.count ||= 1;
      log.ms += at - since;
    }
  }
  if (week.key === key) {
    memory.week = week;
  } else {
    const downNow = services
      .filter(({ id }) => memory.services[id]?.status === 'down')
      .map(alertName);
    downNow.push(
      ...providers
        .filter(({ id }) => providerStates[id]?.status === 'down')
        .map(providerName)
    );
    if (memory.peer?.status === 'down') downNow.push(peerTarget.name);
    fresh.push(weeklyMessage(week, downNow, kind, ownUrl));
    memory.week = { key, outages: {} };
  }

  const { outbox, delivered } = await deliver(
    createChannels(options.secrets, options.fetch),
    memory.outbox,
    fresh
  );
  memory.outbox = outbox;

  const lines = linesOf(services);
  return {
    memory,
    lines,
    delivered,
    changed: changes.length > 0,
    samples: [...checked].map((service) => ({
      service,
      up: memory.services[service]?.status !== 'down',
    })),
    results: {
      monitor: kind,
      checkedAt: now(),
      services: lines.map((line) =>
        lineState(line, memory.services, startedAt)
      ),
      providers: providers.map(({ id, name }) => ({
        name,
        status: memory.providers[id] ?? 'unknown',
        projects: projectsOf(id),
      })),
    },
  };
}

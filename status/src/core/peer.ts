import {
  BACKUP_RESULTS_URL,
  BACKUP_STALE_MS,
  PAGE_MARKER,
  PRIMARY_STALE_MS,
  PRIMARY_URL,
} from './config.ts';
import { page } from './checks.ts';
import type { CheckContext, CheckResult, MonitorKind } from './types.ts';

const TIMEOUT_MS = 10_000;

async function readCheckedAt(
  context: CheckContext,
  url: string
): Promise<number | undefined> {
  try {
    const response = await context.fetch(url, {
      signal: AbortSignal.timeout(context.timeoutMs ?? TIMEOUT_MS),
    });
    if (!response.ok) return undefined;
    const { checkedAt } = (await response.json()) as { checkedAt?: unknown };
    return typeof checkedAt === 'number' ? checkedAt : undefined;
  } catch {
    return undefined;
  }
}

// Watches the other monitor through its public page and results file. The age
// counts from the last results seen, or from the first look if there were none.
export async function checkPeer(
  kind: MonitorKind,
  context: CheckContext,
  now: number,
  lastSeenAt: number = now
): Promise<{ result: CheckResult; seenAt: number }> {
  if (kind === 'backup') {
    const loads = await page(`${PRIMARY_URL}/`, PAGE_MARKER)(context);
    if (loads.outcome === 'failed') {
      return {
        result: {
          outcome: 'failed',
          reason: `the page does not load (${loads.reason})`,
        },
        seenAt: lastSeenAt,
      };
    }
  }
  const url =
    kind === 'primary' ? BACKUP_RESULTS_URL : `${PRIMARY_URL}/status.json`;
  const limit = kind === 'primary' ? BACKUP_STALE_MS : PRIMARY_STALE_MS;
  const seenAt = Math.max(lastSeenAt, (await readCheckedAt(context, url)) ?? 0);
  const result: CheckResult =
    now - seenAt > limit
      ? { outcome: 'failed', reason: 'it stopped checking: no new results' }
      : { outcome: 'ok' };
  return { result, seenAt };
}

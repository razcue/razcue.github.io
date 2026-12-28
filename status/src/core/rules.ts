import { FAILURES_TO_BE_DOWN, REMINDER_MS } from './config.ts';
import type { CheckResult, ServiceState } from './types.ts';

export type Change = 'down' | 'recovered' | 'reminder' | null;

// Turns one check result into the service's next state, and says whether
// Rayko should hear about it
export function applyResult(
  previous: ServiceState | undefined,
  result: CheckResult,
  now: number,
  failuresToBeDown = FAILURES_TO_BE_DOWN
): { state: ServiceState; change: Change } {
  const before: ServiceState = previous ?? {
    status: 'unknown',
    since: now,
    failures: 0,
    checkedAt: now,
  };

  if (result.outcome === 'skipped') {
    return { state: { ...before, checkedAt: now }, change: null };
  }

  if (result.outcome === 'ok') {
    return {
      state: {
        status: 'up',
        since: before.status === 'up' ? before.since : now,
        failures: 0,
        checkedAt: now,
      },
      change: before.status === 'down' ? 'recovered' : null,
    };
  }

  const failures = before.failures + 1;
  const firstFailureAt = before.firstFailureAt ?? now;
  const state: ServiceState = {
    ...before,
    failures,
    firstFailureAt,
    checkedAt: now,
  };

  if (before.status === 'down') {
    const due = now - (before.messagedAt ?? 0) >= REMINDER_MS;
    return due
      ? { state: { ...state, messagedAt: now }, change: 'reminder' }
      : { state, change: null };
  }
  if (failures < failuresToBeDown) return { state, change: null };
  return {
    state: { ...state, status: 'down', since: firstFailureAt, messagedAt: now },
    change: 'down',
  };
}

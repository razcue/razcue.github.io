// Addresses and limits shared by both monitors. Public values only: secrets
// come from each platform's secret storage.
import type { Share } from './types.ts';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

export const PRIMARY_URL = 'https://status.razcue-dev.workers.dev';
export const BACKUP_URL = 'https://razcue.github.io/status/';
export const BACKUP_RESULTS_URL =
  'https://raw.githubusercontent.com/razcue/razcue.github.io/status-data/status.json';

// Older results than this mean that the monitor stopped
export const PRIMARY_STALE_MS = 15 * MINUTE;
export const BACKUP_STALE_MS = 2 * HOUR;

// Minutes between checks; 0 means on every run
export const PROVIDER_EVERY = { primary: 15, backup: 0 };
export const PEER_EVERY = { primary: 15, backup: 0 };
// The Worker's schedules (wrangler.jsonc). The CPU limit is per run, so the
// checks of every 5 minutes are shared by two runs, and those that take turns
// have their own.
export const SCHEDULES: Record<string, Share> = {
  '*/5 * * * *': 'first',
  '2-59/5 * * * *': 'turns',
  '4-59/5 * * * *': 'second',
};
// The free plan gives the Worker 10 ms of CPU per run, and each request costs
// some: checks that aren't due on every run take turns, the oldest first
export const TURNS_PER_RUN = 4;
export const HISTORY_EVERY_MS = HOUR;

export const REMINDER_MS = 24 * HOUR;
export const CONFIRM_DELAY_MS = 2 * MINUTE;
export const FAILURES_TO_BE_DOWN = 2;
export const HISTORY_DAYS = 90;
export const TIME_ZONE = 'America/Havana';

// Text that is always in the primary page, so the backup knows it's the real one
export const PAGE_MARKER = 'data-status-page';

import { TIME_ZONE } from './config.ts';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKLY_HOUR = 9;

const havana = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const havanaParts = new Intl.DateTimeFormat('en-US', {
  timeZone: TIME_ZONE,
  weekday: 'short',
  year: 'numeric',
  month: 'numeric',
  day: 'numeric',
  hour: 'numeric',
  hourCycle: 'h23',
});

export const formatHavana = (at: number) => `${havana.format(at)} (Havana)`;

const count = (n: number, unit: string) => `${n} ${unit}${n === 1 ? '' : 's'}`;

export function formatDuration(ms: number): string {
  const total = Math.max(1, Math.round(ms / MINUTE));
  const days = Math.floor(total / 1440);
  const hours = Math.floor((total % 1440) / 60);
  const minutes = total % 60;
  const parts = [
    days && count(days, 'day'),
    hours && count(hours, 'hour'),
    // Minutes stop mattering after a day
    !days && minutes && count(minutes, 'minute'),
  ].filter(Boolean);
  return parts.join(' ');
}

export const utcDay = (at: number) => new Date(at).toISOString().slice(0, 10);

// The date of the last Monday 09:00 in Havana: it changes once a week, however
// late the run that notices it is
export function weekKey(now: number): string {
  const parts = Object.fromEntries(
    havanaParts.formatToParts(now).map(({ type, value }) => [type, value])
  );
  let daysBack = WEEKDAYS.indexOf(parts.weekday ?? 'Mon');
  if (daysBack === 0 && Number(parts.hour) < WEEKLY_HOUR) daysBack = 7;
  const today = Date.UTC(
    Number(parts.year),
    Number(parts.month) - 1,
    Number(parts.day)
  );
  return utcDay(today - daysBack * DAY);
}

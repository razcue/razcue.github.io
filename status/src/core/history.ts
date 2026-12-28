import { HISTORY_DAYS } from './config.ts';
import type { Line } from './lines.ts';
import { utcDay } from './time.ts';
import type { ServiceHistory } from './types.ts';

const DAY = 86_400_000;

export interface DailyTotal {
  service: string;
  day: string;
  checks: number;
  failed: number;
}

export const oldestDay = (now: number) =>
  utcDay(now - (HISTORY_DAYS - 1) * DAY);

export function buildHistory(
  totals: DailyTotal[],
  lines: Line[],
  now: number
): Record<string, ServiceHistory> {
  const days = Array.from({ length: HISTORY_DAYS }, (_, index) =>
    utcDay(now - (HISTORY_DAYS - 1 - index) * DAY)
  );
  const byKey = new Map(
    totals.map((row) => [`${row.service} ${row.day}`, row])
  );
  return Object.fromEntries(
    lines.map(({ id, members }) => {
      const parts = members.map((member) => {
        const rows = days.map((day) => byKey.get(`${member} ${day}`));
        const sum = (field: 'checks' | 'failed') =>
          rows.reduce((total, row) => total + (row?.[field] ?? 0), 0);
        const checks = sum('checks');
        return {
          rows,
          uptime: checks ? (100 * (checks - sum('failed'))) / checks : null,
        };
      });
      const letters = days.map((_, index) => {
        const today = parts.map(({ rows }) => rows[index]);
        if (today.some((row) => row && row.failed > 0)) return 'd';
        return today.some((row) => row && row.checks > 0) ? 'u' : 'n';
      });
      // Parts are checked at different paces, so the worst one speaks for all
      const uptimes = parts.flatMap(({ uptime }) => uptime ?? []);
      const uptime = uptimes.length > 0 ? Math.min(...uptimes) : null;
      return [id, { days: letters.join(''), uptime }];
    })
  );
}

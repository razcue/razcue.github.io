import { HISTORY_DAYS } from './config.ts';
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
  serviceIds: string[],
  now: number
): Record<string, ServiceHistory> {
  const days = Array.from({ length: HISTORY_DAYS }, (_, index) =>
    utcDay(now - (HISTORY_DAYS - 1 - index) * DAY)
  );
  const byKey = new Map(
    totals.map((row) => [`${row.service} ${row.day}`, row])
  );
  return Object.fromEntries(
    serviceIds.map((id) => {
      let checks = 0;
      let failed = 0;
      const letters = days.map((day) => {
        const row = byKey.get(`${id} ${day}`);
        if (!row || row.checks === 0) return 'n';
        checks += row.checks;
        failed += row.failed;
        return row.failed > 0 ? 'd' : 'u';
      });
      const uptime = checks ? (100 * (checks - failed)) / checks : null;
      return [id, { days: letters.join(''), uptime }];
    })
  );
}

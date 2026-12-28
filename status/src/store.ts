import { HISTORY_EVERY_MS } from './core/config.ts';
import { buildHistory, oldestDay, type DailyTotal } from './core/history.ts';
import { utcDay } from './core/time.ts';
import type { PublicResults } from './core/types.ts';
import type { RunReport } from './core/monitor.ts';
import { emptyMemory } from './core/monitor.ts';
import type { Memory } from './core/types.ts';

// The part of Cloudflare's D1 API that this project uses
export interface Statement {
  bind: (...values: unknown[]) => Statement;
  first: <T>() => Promise<T | null>;
  all: <T>() => Promise<{ results: T[] }>;
}
export interface Database {
  prepare: (sql: string) => Statement;
  batch: (statements: Statement[]) => Promise<unknown>;
}

async function readDocument<T>(db: Database, key: string): Promise<T | null> {
  const row = await db
    .prepare('SELECT value FROM documents WHERE key = ?')
    .bind(key)
    .first<{ value: string }>();
  return row ? (JSON.parse(row.value) as T) : null;
}

const writeDocument = (db: Database, key: string, value: unknown) =>
  db
    .prepare(
      'INSERT INTO documents (key, value) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET value = excluded.value'
    )
    .bind(key, JSON.stringify(value));

export const readMemory = async (db: Database): Promise<Memory> =>
  (await readDocument<Memory>(db, 'memory')) ?? emptyMemory();

// The history has its own row, because it's rebuilt less often
export async function readResults(db: Database): Promise<PublicResults | null> {
  const [results, history] = await Promise.all([
    readDocument<PublicResults>(db, 'results'),
    readDocument<PublicResults['history']>(db, 'history'),
  ]);
  return results && { ...results, history: history ?? results.history };
}

export async function saveRun(
  db: Database,
  { memory, results, samples, changed }: RunReport,
  now: number
): Promise<void> {
  const last = memory.historyAt;
  // Rebuilding it takes a good part of the CPU time a run may use
  const rebuild =
    changed ||
    last === undefined ||
    now - last >= HISTORY_EVERY_MS ||
    utcDay(now) !== utcDay(last);

  const day = utcDay(now);
  const writes = [
    // The memory goes first: if the history fails, no alert is repeated
    writeDocument(db, 'memory', {
      ...memory,
      historyAt: rebuild ? now : last,
    }),
    writeDocument(db, 'results', results),
  ];
  if (samples.length > 0) {
    writes.push(
      db
        .prepare(
          `INSERT INTO daily (service, day, checks, failed) VALUES ${samples.map(() => '(?, ?, 1, ?)').join(', ')} ON CONFLICT (service, day) DO UPDATE SET checks = checks + 1, failed = failed + excluded.failed`
        )
        .bind(
          ...samples.flatMap(({ service, up }) => [service, day, up ? 0 : 1])
        )
    );
  }
  await db.batch(writes);
  if (!rebuild) return;

  await db.batch([
    db.prepare('DELETE FROM daily WHERE day < ?').bind(oldestDay(now)),
  ]);
  const { results: totals } = await db
    .prepare('SELECT service, day, checks, failed FROM daily')
    .all<DailyTotal>();
  const ids = results.services.map(({ id }) => id);
  await db.batch([
    writeDocument(db, 'history', buildHistory(totals, ids, now)),
  ]);
}

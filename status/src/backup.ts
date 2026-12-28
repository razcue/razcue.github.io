// One run of the backup monitor, started by .github/workflows/status-backup.yml.
//   MEMORY_FILE   what the last run remembered (private, kept in the Actions cache)
//   RESULTS_FILE  what the public page shows
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { emptyMemory, runMonitor } from './core/monitor.ts';
import { providers, services } from './core/services.ts';
import type { Memory } from './core/types.ts';

const { MEMORY_FILE, RESULTS_FILE } = process.env;
if (!MEMORY_FILE || !RESULTS_FILE) {
  throw new Error('Set MEMORY_FILE and RESULTS_FILE');
}

async function readMemory(path: string): Promise<Memory> {
  try {
    return JSON.parse(await readFile(path, 'utf8')) as Memory;
  } catch {
    // First run, or a lost cache: at worst one alert is repeated
    return emptyMemory();
  }
}

async function save(path: string, value: unknown) {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, JSON.stringify(value));
}

const report = await runMonitor({
  kind: 'backup',
  memory: await readMemory(MEMORY_FILE),
  services,
  providers,
  secrets: process.env,
  fetch,
  now: Date.now,
  sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
});
await save(MEMORY_FILE, report.memory);
await save(RESULTS_FILE, report.results);

// These logs are public: names and states only
for (const { project, name, status } of report.results.services) {
  console.log(`${status.padEnd(8)}${project}, ${name}`);
}
console.log(`Primary monitor: ${report.memory.peer?.status ?? 'unknown'}`);

if (!report.delivered) {
  // A failed run makes GitHub send its own email
  console.error('No channel took the message');
  process.exitCode = 1;
}

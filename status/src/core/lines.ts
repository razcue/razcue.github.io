import type { PublicResults, Service, ServiceState } from './types.ts';

// A line of the page: one service, or several that share a name
export interface Line {
  id: string;
  project: string;
  name: string;
  members: string[];
}

export function linesOf(services: Service[]): Line[] {
  const lines = new Map<string, Line>();
  for (const { id, project, name } of services) {
    const key = `${project}, ${name}`;
    const line = lines.get(key);
    if (line) line.members.push(id);
    else lines.set(key, { id, project, name, members: [id] });
  }
  return [...lines.values()];
}

export const alertName = ({ project, name, part }: Service) =>
  `${project}, ${name}${part ? ` (${part})` : ''}`;

// Down if any part is down, since the first one failed; up if all are up
export function lineState(
  { id, project, name, members }: Line,
  states: Record<string, ServiceState>,
  now: number
): PublicResults['services'][number] {
  const parts = members.map((member) => states[member]);
  const down = parts.filter((state) => state?.status === 'down');
  const status =
    down.length > 0
      ? 'down'
      : parts.every((state) => state?.status === 'up')
        ? 'up'
        : 'unknown';
  const times = (down.length > 0 ? down : parts).map(
    (state) => state?.since ?? now
  );
  const since = status === 'down' ? Math.min(...times) : Math.max(...times);
  return { id, project, name, status, since };
}

import { formatDuration, formatHavana } from './time.ts';
import type {
  Message,
  MonitorKind,
  ProviderStatus,
  ServiceEvent,
  WeekLog,
} from './types.ts';

const footer = (monitor: MonitorKind, url: string) =>
  `Status page: ${url}\nSent by the ${monitor} monitor.`;

export function providerNote(name: string, status: ProviderStatus): string[] {
  if (status === 'outage') return [`${name} reports an outage.`];
  if (status === 'degraded') return [`${name} reports degraded service.`];
  return [];
}

function describe(event: ServiceEvent): string {
  const duration = formatDuration(event.at - event.since);
  if (event.kind === 'recovered') {
    return `UP AGAIN: ${event.name}, after ${duration}.`;
  }
  const lines = [
    event.kind === 'down'
      ? `DOWN: ${event.name}`
      : `STILL DOWN: ${event.name}, for ${duration}.`,
    `Reason: ${event.reason ?? 'unknown'}`,
    `Since: ${formatHavana(event.since)}`,
    ...event.notes,
  ];
  return lines.join('\n');
}

function subjectOf(events: ServiceEvent[]): string {
  const only = events.length === 1 ? events[0] : undefined;
  if (only) {
    const label = {
      down: 'Down',
      recovered: 'Up again',
      reminder: 'Still down',
    };
    return `${label[only.kind]}: ${only.name}`;
  }
  const total = (kind: ServiceEvent['kind']) =>
    events.filter((event) => event.kind === kind).length;
  return [
    total('down') && `${total('down')} down`,
    total('reminder') && `${total('reminder')} still down`,
    total('recovered') && `${total('recovered')} up again`,
  ]
    .filter(Boolean)
    .join(', ');
}

// Everything that changed in one run goes in one message
export function eventsMessage(
  events: ServiceEvent[],
  monitor: MonitorKind,
  url: string
): Message {
  return {
    subject: subjectOf(events),
    text: [...events.map(describe), footer(monitor, url)].join('\n\n'),
  };
}

export function weeklyMessage(
  week: WeekLog,
  downNow: string[],
  monitor: MonitorKind,
  url: string
): Message {
  const outages = Object.values(week.outages);
  const quiet = outages.length === 0 && downNow.length === 0;
  const lines = quiet
    ? ['All OK: nothing went down this week.']
    : [
        ...outages.map(
          ({ name, count, ms }) =>
            `${name}: down ${count} ${count === 1 ? 'time' : 'times'}` +
            (ms ? `, ${formatDuration(ms)} in total.` : '.')
        ),
        ...downNow.map((name) => `Down right now: ${name}`),
      ];
  return {
    subject: quiet ? 'Weekly summary: all OK' : 'Weekly summary: some outages',
    text: [
      lines.join('\n'),
      'This weekly message also proves that this channel works.',
      footer(monitor, url),
    ].join('\n\n'),
  };
}

// Messages that could not be sent earlier travel with the new ones
export function combine(messages: Message[]): Message {
  const [first] = messages;
  if (first && messages.length === 1) return first;
  return {
    subject: `${messages.length} status updates`,
    text: messages.map(({ text }) => text).join('\n\n———\n\n'),
  };
}

// What one run of the primary checks: a part of the services of every run, or
// those that take turns, the providers and the other monitor
export type Share = 'first' | 'second' | 'turns';

export type MonitorKind = 'primary' | 'backup';

export type CheckResult =
  | { outcome: 'ok' }
  | { outcome: 'failed'; reason: string }
  // Nothing learned (e.g. rate limited): the last result stays
  | { outcome: 'skipped' };

export interface CheckContext {
  fetch: typeof fetch;
  timeoutMs?: number;
  resendKey?: string;
  // For checks that look again after some seconds
  wait: (ms: number) => Promise<void>;
}

export interface Service {
  id: string;
  project: string;
  name: string;
  // Services of a project with the same name share one line on the page; the
  // part tells them apart in alerts
  part?: string;
  // Minutes between checks; 0 means on every run
  every: Record<MonitorKind, number>;
  // Providers it depends on, named in its alerts when they report trouble
  providers: string[];
  check: (context: CheckContext) => Promise<CheckResult>;
}

export type ProviderStatus = 'working' | 'degraded' | 'outage' | 'unknown';

export interface Provider {
  id: string;
  name: string;
  url: string;
}

export interface ServiceState {
  status: 'up' | 'down' | 'unknown';
  // When the current status started (for down: the first failure)
  since: number;
  failures: number;
  checkedAt: number;
  firstFailureAt?: number;
  // Last down alert or reminder
  messagedAt?: number;
}

export interface ServiceEvent {
  kind: 'down' | 'recovered' | 'reminder';
  name: string;
  since: number;
  at: number;
  reason?: string;
  notes: string[];
}

export interface Message {
  subject: string;
  text: string;
}

export type ChannelName = 'email' | 'telegram';

export interface WeekLog {
  key: string;
  outages: Record<string, { name: string; count: number; ms: number }>;
}

// What a monitor remembers between runs. Private: it can hold failure reasons.
export interface Memory {
  services: Record<string, ServiceState>;
  providers: Record<string, ProviderStatus>;
  // Down here means that the provider reports an outage
  providerStates?: Record<string, ServiceState>;
  outbox: Record<ChannelName, Message[]>;
  peer?: ServiceState;
  peerSeenAt?: number;
  week?: WeekLog;
  historyAt?: number;
}

// What the pages show. Public: names, states and times only.
export interface PublicResults {
  monitor: MonitorKind;
  checkedAt: number;
  services: {
    id: string;
    project: string;
    name: string;
    status: ServiceState['status'];
    since: number;
  }[];
  // `projects` is missing in results saved before it existed
  providers: { name: string; status: ProviderStatus; projects?: string[] }[];
  history?: Record<string, ServiceHistory>;
}

export interface ServiceHistory {
  // One letter per day, oldest first: u up, d some downtime, n no data
  days: string;
  uptime: number | null;
}

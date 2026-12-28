import type { CheckContext, CheckResult, ProviderStatus } from './types.ts';

const PAGE_TIMEOUT_MS = 10_000;
// The chat waits for an AI model
const CHAT_TIMEOUT_MS = 15_000;
const SITE_ORIGIN = 'https://razcue.github.io';
const CHAT_QUESTION =
  'Status check: in one short sentence, what does Rayko do?';
// What the chat API answers, with a 200, when the model returns nothing
const CANNED_APOLOGY = 'Sorry, I could not generate a response';

const ok: CheckResult = { outcome: 'ok' };
const failed = (reason: string): CheckResult => ({ outcome: 'failed', reason });

interface Answer {
  status: number;
  text: string;
}

// The timeout covers the body too, not only the headers
async function request(
  context: CheckContext,
  url: string,
  timeoutMs: number,
  init: RequestInit = {}
): Promise<Answer | CheckResult> {
  const signal = AbortSignal.timeout(context.timeoutMs ?? timeoutMs);
  try {
    const response = await context.fetch(url, { ...init, signal });
    return { status: response.status, text: await response.text() };
  } catch {
    return failed(signal.aborted ? 'timeout' : 'no connection');
  }
}

const isResult = (value: Answer | CheckResult): value is CheckResult =>
  'outcome' in value;

const postJson = (body: unknown): RequestInit => ({
  method: 'POST',
  headers: { 'Content-Type': 'application/json', Origin: SITE_ORIGIN },
  body: JSON.stringify(body),
});

function parse(text: string): Record<string, unknown> {
  try {
    const value: unknown = JSON.parse(text);
    return value && typeof value === 'object'
      ? (value as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

export const page =
  (url: string, expected: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(context, url, PAGE_TIMEOUT_MS);
    if (isResult(answer)) return answer;
    if (answer.status !== 200) return failed(`HTTP ${answer.status}`);
    return answer.text.includes(expected) ? ok : failed('unexpected content');
  };

export const chat =
  (url: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(
      context,
      url,
      CHAT_TIMEOUT_MS,
      postJson({ message: CHAT_QUESTION })
    );
    if (isResult(answer)) return answer;
    if (answer.status === 429) return { outcome: 'skipped' };
    if (answer.status !== 200) return failed(`HTTP ${answer.status}`);
    const { reply } = parse(answer.text);
    const real =
      typeof reply === 'string' &&
      reply.trim() !== '' &&
      !reply.includes(CANNED_APOLOGY);
    return real ? ok : failed('no real answer');
  };

// An empty form is rejected before any email is sent
export const contactForm =
  (url: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(context, url, PAGE_TIMEOUT_MS, postJson({}));
    if (isResult(answer)) return answer;
    if (answer.status !== 400) return failed(`HTTP ${answer.status}`);
    return parse(answer.text).error === 'All fields are required'
      ? ok
      : failed('unexpected content');
  };

// The form's own server says whether its email key is accepted
export const formEmail =
  (url: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(context, url, PAGE_TIMEOUT_MS);
    if (isResult(answer)) return answer;
    if (answer.status !== 200) return failed(`HTTP ${answer.status}`);
    const { email } = parse(answer.text);
    if (email === 'unknown') return { outcome: 'skipped' };
    return email === 'working' ? ok : failed('its email key does not work');
  };

const RESEND_EMAILS = 'https://api.resend.com/emails';
// Resend's own inbox for tests: nobody receives these emails
export const TEST_INBOX = 'delivered+status@resend.dev';
const LOOK_AGAIN_MS = [3000, 7000, 15_000];

// Sends a real email to Resend's test inbox and waits until it's delivered
export async function emailDelivery(
  context: CheckContext
): Promise<CheckResult> {
  if (!context.resendKey) return { outcome: 'skipped' };
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${context.resendKey}`,
  };
  const sent = await request(context, RESEND_EMAILS, PAGE_TIMEOUT_MS, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      from: 'Status <onboarding@resend.dev>',
      to: TEST_INBOX,
      subject: '[Status] Delivery check',
      text: 'Sent by the status monitor to check that email works.',
    }),
  });
  if (isResult(sent)) return sent;
  const { id, name } = parse(sent.text);
  if (sent.status === 429) {
    return String(name).includes('quota')
      ? failed('the sending quota is used up')
      : { outcome: 'skipped' };
  }
  if (sent.status !== 200 || typeof id !== 'string') {
    return failed(`Resend refused the email (HTTP ${sent.status})`);
  }

  for (const ms of LOOK_AGAIN_MS) {
    await context.wait(ms);
    const answer = await request(
      context,
      `${RESEND_EMAILS}/${id}`,
      PAGE_TIMEOUT_MS,
      { headers }
    );
    if (isResult(answer)) continue;
    const email = parse(answer.text);
    // A key that may only send can't look, but Resend did accept the email
    if (email.name === 'restricted_api_key') return ok;
    if (email.last_event === 'delivered') return ok;
    if (['bounced', 'failed', 'suppressed'].includes(String(email.last_event)))
      return failed(`the test email was ${String(email.last_event)}`);
  }
  return failed('the test email was accepted but not delivered');
}

// Asks for a table that visitors may not read. The refusal (42501) comes from
// Postgres itself, so it proves that the database works and shows no data.
export const supabaseDatabase =
  (projectUrl: string, publicKey: string, table: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(
      context,
      `${projectUrl}/rest/v1/${table}?select=id&limit=1`,
      PAGE_TIMEOUT_MS,
      { headers: { apikey: publicKey } }
    );
    if (isResult(answer)) return answer;
    if (answer.status === 200 || parse(answer.text).code === '42501') return ok;
    return failed(
      answer.status === 540
        ? 'the Supabase project is paused'
        : `HTTP ${answer.status}`
    );
  };

// Without a player's session the function refuses with its own { error };
// Supabase's gateway, when the function is missing or broken, never does
export const signedInFunction =
  (url: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const answer = await request(context, url, PAGE_TIMEOUT_MS, postJson({}));
    if (isResult(answer)) return answer;
    return answer.status === 401 && typeof parse(answer.text).error === 'string'
      ? ok
      : failed(`HTTP ${answer.status}`);
  };

// What `npx` needs: the latest version, and its file
export const npmPackage =
  (name: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const latest = await request(
      context,
      `https://registry.npmjs.org/${name}/latest`,
      PAGE_TIMEOUT_MS
    );
    if (isResult(latest)) return latest;
    if (latest.status !== 200) return failed(`HTTP ${latest.status}`);
    const dist = parse(latest.text).dist as { tarball?: string } | undefined;
    if (!dist?.tarball) return failed('no version to install');
    const file = await request(context, dist.tarball, PAGE_TIMEOUT_MS, {
      method: 'HEAD',
    });
    if (isResult(file)) return file;
    return file.status === 200
      ? ok
      : failed(`its file cannot be downloaded (HTTP ${file.status})`);
  };

// What installing a Claude Code plugin needs: a repository that can be cloned,
// a marketplace that lists the plugin, and the plugin in the folder it names
export const plugin =
  (repository: string, name: string) =>
  async (context: CheckContext): Promise<CheckResult> => {
    const clone = await request(
      context,
      `https://github.com/${repository}.git/info/refs?service=git-upload-pack`,
      PAGE_TIMEOUT_MS
    );
    if (isResult(clone)) return clone;
    if (clone.status !== 200) {
      return failed(`the repository cannot be cloned (HTTP ${clone.status})`);
    }
    const read = (path: string) =>
      request(
        context,
        `https://raw.githubusercontent.com/${repository}/HEAD/${path}`,
        PAGE_TIMEOUT_MS
      );
    const marketplace = await read('.claude-plugin/marketplace.json');
    if (isResult(marketplace)) return marketplace;
    const { plugins } = parse(marketplace.text);
    const entry = (Array.isArray(plugins) ? plugins : []).find(
      (item: { name?: string }) => item.name === name
    ) as { source?: unknown } | undefined;
    if (typeof entry?.source !== 'string') {
      return failed('the marketplace does not list the plugin');
    }
    const folder = entry.source.replace(/^\.\//, '').replace(/\/$/, '');
    const manifest = await read(`${folder}/.claude-plugin/plugin.json`);
    if (isResult(manifest)) return manifest;
    return parse(manifest.text).name === name
      ? ok
      : failed('the plugin is not in its folder');
  };

const INDICATORS: Record<string, ProviderStatus> = {
  none: 'working',
  minor: 'degraded',
  maintenance: 'degraded',
  major: 'outage',
  critical: 'outage',
};

export async function providerStatus(
  context: CheckContext,
  url: string
): Promise<ProviderStatus> {
  const answer = await request(context, url, PAGE_TIMEOUT_MS);
  if (isResult(answer) || answer.status !== 200) return 'unknown';
  const status = parse(answer.text).status as
    { indicator?: string } | undefined;
  return INDICATORS[status?.indicator ?? ''] ?? 'unknown';
}

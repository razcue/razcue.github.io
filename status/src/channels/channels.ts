import type { ChannelName, Message } from '../core/types.ts';

export interface Secrets {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
  RESEND_API_KEY?: string;
  ALERT_EMAIL?: string;
}

export interface Channel {
  name: ChannelName;
  label: string;
  configured: boolean;
  // Never throws. False means that it should be tried again.
  send: (message: Message) => Promise<boolean>;
}

const SEND_TIMEOUT_MS = 10_000;
const TELEGRAM_MAX_LENGTH = 4096;

// The Telegram token is part of the address, so an error or an address is
// never logged or passed on from here
async function post(
  fetcher: typeof fetch,
  url: string,
  body: unknown,
  headers: Record<string, string> = {}
): Promise<boolean> {
  try {
    const response = await fetcher(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...headers },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
    });
    await response.body?.cancel();
    return response.ok;
  } catch {
    return false;
  }
}

export function createChannels(
  secrets: Secrets,
  fetcher: typeof fetch
): Channel[] {
  const { TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID, RESEND_API_KEY, ALERT_EMAIL } =
    secrets;
  return [
    {
      name: 'email',
      label: 'Email',
      configured: Boolean(RESEND_API_KEY && ALERT_EMAIL),
      send: ({ subject, text }) =>
        post(
          fetcher,
          'https://api.resend.com/emails',
          {
            // Resend's shared sender: it only delivers to the account's own address
            from: 'Status <onboarding@resend.dev>',
            to: ALERT_EMAIL,
            subject: `[Status] ${subject}`,
            text,
          },
          { Authorization: `Bearer ${RESEND_API_KEY}` }
        ),
    },
    {
      name: 'telegram',
      label: 'Telegram',
      configured: Boolean(TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID),
      send: ({ subject, text }) =>
        post(
          fetcher,
          `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            chat_id: TELEGRAM_CHAT_ID,
            text: `${subject}\n\n${text}`.slice(0, TELEGRAM_MAX_LENGTH),
            link_preview_options: { is_disabled: true },
          }
        ),
    },
  ];
}

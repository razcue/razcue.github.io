// Turns a chat reply into text and short links. The assistant is asked to
// write [short text](address), but models also write bare addresses, so web
// addresses, emails and phone numbers are found as well.

export type Segment = string | { text: string; href: string };

// Sites whose links keep the text the assistant gave them. A link to any other
// site shows where it goes, in case the assistant made it up.
const SITE_NAMES: Record<string, string> = {
  'github.com': 'GitHub',
  'dev.to': 'dev.to',
  'bsky.app': 'Bluesky',
  'instagram.com': 'Instagram',
  'npmjs.com': 'npm',
  'razcue.github.io': 'razcue.github.io',
  't3super.razcue-dev.workers.dev': 'T3Super',
  'status.razcue-dev.workers.dev': 'status page',
};

// Phone numbers come with spaces and any kind of hyphen: +53 5476‑1244
const PATTERN = new RegExp(
  [
    String.raw`\[(?<label>[^\]\n]+)\]\((?<target>[^\s()]+(?:\([^\s()]*\)[^\s()]*)*)\)`,
    String.raw`(?<url>https?:\/\/[^\s<>"'\])]+)`,
    String.raw`(?<email>[\w.+\-]+@[\w\-]+(?:\.[\w\-]+)+)`,
    String.raw`(?<phone>\+\d[\d\s().\-‐‑–]{6,18}\d)`,
  ].join('|'),
  'g'
);

function webLink(address: string, label?: string): Segment {
  let url: URL;
  try {
    url = new URL(address);
  } catch {
    return label ?? address;
  }
  const host = url.hostname.replace(/^www\./, '');
  const name = SITE_NAMES[host];
  if (!name) return { text: host, href: url.href };
  const isAddress = !label || /^https?:/.test(label);
  return { text: isAddress ? name : label, href: url.href };
}

const phoneLink = (number: string, label = number): Segment => ({
  text: label,
  href: `tel:+${number.replace(/\D/g, '')}`,
});

function markdownLink(label: string, target: string): Segment {
  if (/^https?:/i.test(target)) return webLink(target, label);
  if (/^mailto:[^\s?]+@[^\s?]+$/i.test(target)) {
    return { text: label, href: target };
  }
  if (/^tel:\+?[\d\-.]+$/i.test(target)) return phoneLink(target, label);
  // Anything else (javascript:, a relative path) stays as text
  return label;
}

/** Drops a label at the end of a text that only repeats the link after it. */
function withoutLabel(before: string, name: string): string {
  const label = before.replace(/\s*[:–—]\s*$/, '');
  const start = label.length - name.length;
  const repeats =
    label !== before &&
    label.slice(start).toLowerCase() === name.toLowerCase() &&
    !/[\p{L}\p{N}]/u.test(label[start - 1] ?? '');
  return start >= 0 && repeats ? label.slice(0, start) : before;
}

export function parseReply(reply: string): Segment[] {
  const text = reply.replace(/\*\*(.+?)\*\*/g, '$1');
  const segments: Segment[] = [];
  let end = 0;

  for (const match of text.matchAll(PATTERN)) {
    const { label, target, url, email, phone } = match.groups ?? {};
    let before = text.slice(end, match.index);
    let found = match[0];
    let segment: Segment;

    if (target) {
      segment = markdownLink(label, target);
    } else if (url) {
      // The full stop after an address belongs to the sentence
      found = url.replace(/[.,;:!?*]+$/, '');
      segment = webLink(found);
    } else if (email) {
      segment = { text: email, href: `mailto:${email}` };
    } else {
      segment = phoneLink(phone);
    }

    // "GitHub: https://github.com/…" becomes one link, not "GitHub: GitHub"
    if (typeof segment !== 'string') {
      before = withoutLabel(before, segment.text);
    }
    if (before) segments.push(before);
    segments.push(segment);
    end = match.index + found.length;
  }

  if (end < text.length) segments.push(text.slice(end));
  return segments;
}

/** The reply without link syntax, for the contact form. */
export const plainReply = (reply: string): string =>
  parseReply(reply)
    .map((segment) => (typeof segment === 'string' ? segment : segment.text))
    .join('');

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

/** The conversation as a contact form message; drops the oldest turns. */
export function conversationMessage(
  messages: ChatMessage[],
  labels: { intro: string; visitor: string; assistant: string },
  limit = 4000
): string {
  let turns = messages.map(({ role, content }) =>
    role === 'user'
      ? `${labels.visitor}: ${content}`
      : `${labels.assistant}: ${plainReply(content)}`
  );
  const build = () => `${labels.intro}\n\n${turns.join('\n\n')}`;
  while (turns.length > 1 && build().length > limit) turns = turns.slice(1);
  return build().slice(0, limit);
}

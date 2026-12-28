import { combine } from '../core/messages.ts';
import type { ChannelName, Message } from '../core/types.ts';
import type { Channel } from './channels.ts';

const MAX_WAITING = 10;

export interface Delivery {
  outbox: Record<ChannelName, Message[]>;
  // False when there was something to say and no channel took it
  delivered: boolean;
}

// Each channel has its own queue, so one failing never holds the other back
export async function deliver(
  channels: Channel[],
  outbox: Record<ChannelName, Message[]>,
  fresh: Message[]
): Promise<Delivery> {
  const missing = channels
    .filter(({ configured }) => !configured)
    .map(({ label }) => `${label} is not configured.`);

  const next: Record<ChannelName, Message[]> = { email: [], telegram: [] };
  const sent = await Promise.all(
    channels.map(async (channel) => {
      if (!channel.configured) return false;
      const waiting = [...outbox[channel.name], ...fresh];
      if (waiting.length === 0) return true;
      const { subject, text } = combine(waiting);
      const ok = await channel.send({
        subject,
        text: [text, ...missing].join('\n\n'),
      });
      if (!ok) next[channel.name] = waiting.slice(-MAX_WAITING);
      return ok;
    })
  );
  return { outbox: next, delivered: fresh.length === 0 || sent.includes(true) };
}

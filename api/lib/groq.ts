// Single place for calls to Groq, shared by the chat and the Alexa skill.
//
// Groq retires models with a few weeks' notice (llama-3.3-70b-versatile stopped
// on 2026-08-16 and took the chat down), so each request walks a list: if a
// model is gone, the next one answers. GROQ_MODEL, when set, is tried first,
// so a replacement needs no code change.
// Retirements are announced at https://console.groq.com/docs/deprecations

const ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_MODELS = ['openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
// Below the 10s maxDuration in vercel.json, so callers can still reply
const TOTAL_TIMEOUT_MS = 8500;

export type GroqMessage = {
  role: 'system' | 'user' | 'assistant';
  content: string;
};

interface GroqOptions {
  apiKey: string;
  messages: GroqMessage[];
  /** Includes the model's reasoning tokens, so leave room above the reply. */
  maxTokens: number;
}

/** The reply text, or null if the model returned none. Throws if every model fails. */
export async function groqReply({
  apiKey,
  messages,
  maxTokens,
}: GroqOptions): Promise<string | null> {
  const models = [
    ...new Set([process.env.GROQ_MODEL, ...DEFAULT_MODELS].filter(Boolean)),
  ] as string[];
  const signal = AbortSignal.timeout(TOTAL_TIMEOUT_MS);
  let lastError = '';

  for (const model of models) {
    const response = await fetch(ENDPOINT, {
      method: 'POST',
      signal,
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        max_completion_tokens: maxTokens,
        // GPT-OSS models reason before answering: keep it short and private
        ...(model.startsWith('openai/gpt-oss') && {
          reasoning_effort: 'low',
          include_reasoning: false,
        }),
      }),
    });

    if (response.ok) {
      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      return data.choices?.[0]?.message?.content?.trim() || null;
    }

    lastError = `${model}: ${response.status} ${await response.text()}`;
    console.error('Groq API error:', lastError);
    // A bad key fails the same way on every model
    if (response.status === 401) break;
  }

  throw new Error(`No Groq model answered (${lastError})`);
}

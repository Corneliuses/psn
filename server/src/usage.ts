/*
 * Reports what each Gemini call used to AI Console (https://ai.brcornelius.com),
 * Brian's tracker of what his apps spend on AI. Counts only: the model, token
 * counts and grounded searches. Never a question, an answer, or who asked.
 *
 * Off unless AI_CONSOLE_KEY is set. On Lambda the process is frozen once the
 * response is sent, so the report is awaited (with a short timeout) rather than
 * left running; it never throws and never changes the answer.
 */

// Not ai.brcornelius.com: Cloudflare's Bot Fight Mode on that zone challenges server requests from AWS, Vercel and Google.
export const AI_CONSOLE_ENDPOINT = 'https://ai-console.brcornelius.workers.dev/ingest/v1/events';

export interface GeminiUsage {
  model: string;
  inputTokens: number;
  /** Reply tokens, thinking included (Google bills thinking as output). */
  outputTokens: number;
  /** Google Search queries the grounded call ran (billed per query). */
  searches: number;
}

/** Gemini's `usageMetadata`, as `generateContent` returns it. */
export interface GeminiUsageMetadata {
  promptTokenCount?: number;
  candidatesTokenCount?: number;
  thoughtsTokenCount?: number;
  toolUsePromptTokenCount?: number;
}

const count = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.round(value) : 0;

/**
 * What one call used. Search results the model reads (tool-use prompt tokens)
 * are billed as input. Implicitly cached prompt tokens stay in input at the
 * full rate, so a repeated prompt is slightly overstated. Null when nothing
 * was used.
 */
export function usageFrom(model: string, meta: GeminiUsageMetadata | undefined, searches: number): GeminiUsage | null {
  const inputTokens = count(meta?.promptTokenCount) + count(meta?.toolUsePromptTokenCount);
  const outputTokens = count(meta?.candidatesTokenCount) + count(meta?.thoughtsTokenCount);
  if (!inputTokens && !outputTokens && !searches) return null;
  return { model, inputTokens, outputTokens, searches };
}

export type UsageReporter = (usage: GeminiUsage) => Promise<void>;

/** A reporter that posts each call to AI Console, or undefined without a key. */
export function aiConsoleReporter(options: {
  key: string | undefined;
  fetch?: typeof fetch;
  now?: () => number;
  timeoutMs?: number;
}): UsageReporter | undefined {
  const key = options.key?.trim();
  if (!key) return undefined;
  const fetchImpl = options.fetch ?? fetch;
  const now = options.now ?? Date.now;
  return async (usage) => {
    const metrics: Record<string, number> = { input_tokens: usage.inputTokens, output_tokens: usage.outputTokens };
    if (usage.searches) metrics.searches = usage.searches;
    try {
      const response = await fetchImpl(AI_CONSOLE_ENDPOINT, {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
        body: JSON.stringify({
          events: [
            { id: crypto.randomUUID(), at: now(), feature: 'help', provider: 'google', model: usage.model, calls: 1, metrics },
          ],
        }),
        signal: AbortSignal.timeout(options.timeoutMs ?? 2_000),
      });
      if (!response.ok) console.error('AI Console report failed', response.status);
      await response.body?.cancel();
    } catch (error) {
      console.error('AI Console report failed', error instanceof Error ? error.message : 'error');
    }
  };
}

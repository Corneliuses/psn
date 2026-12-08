import { describe, expect, it, vi } from 'vitest';

import { createGeminiClient } from '../src/gemini';
import { AI_CONSOLE_ENDPOINT, aiConsoleReporter, usageFrom, type GeminiUsage } from '../src/usage';

const jsonResponse = (body: unknown, status = 200): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });

const answer = (extra: Record<string, unknown> = {}) =>
  jsonResponse({
    candidates: [{ content: { parts: [{ text: '{"answer":"hi"}' }] }, groundingMetadata: { webSearchQueries: ['q1', 'q2'] } }],
    usageMetadata: { promptTokenCount: 100, toolUsePromptTokenCount: 40, candidatesTokenCount: 20, thoughtsTokenCount: 30 },
    ...extra,
  });

describe('usageFrom', () => {
  it('adds search reading to input and thinking to output', () => {
    expect(
      usageFrom('m', { promptTokenCount: 100, toolUsePromptTokenCount: 40, candidatesTokenCount: 20, thoughtsTokenCount: 30 }, 2),
    ).toEqual({ model: 'm', inputTokens: 140, outputTokens: 50, searches: 2 });
  });
  it('is null when nothing was used', () => {
    expect(usageFrom('m', undefined, 0)).toBeNull();
  });
});

describe('createGeminiClient usage', () => {
  it('reports each answered call once, before returning', async () => {
    const seen: GeminiUsage[] = [];
    const client = createGeminiClient({
      apiKey: 'k',
      model: 'gemini-3.8-flash',
      fetch: (async () => answer()) as unknown as typeof fetch,
      reportUsage: async (usage) => {
        seen.push(usage);
      },
    });
    await client.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }]);
    expect(seen).toEqual([{ model: 'gemini-3.8-flash', inputTokens: 140, outputTokens: 50, searches: 2 }]);
  });

  it('still reports a truncated reply, which Google bills', async () => {
    const seen: GeminiUsage[] = [];
    const client = createGeminiClient({
      apiKey: 'k',
      fetch: (async () =>
        jsonResponse({
          candidates: [{ content: { parts: [{ text: '{"ans' }] }, finishReason: 'MAX_TOKENS' }],
          usageMetadata: { promptTokenCount: 5, candidatesTokenCount: 8192 },
        })) as unknown as typeof fetch,
      reportUsage: async (usage) => {
        seen.push(usage);
      },
    });
    await expect(client.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }])).rejects.toThrow('truncated');
    expect(seen).toHaveLength(1);
  });

  it('still reports a blocked reply, and skips a call with nothing used', async () => {
    const seen: GeminiUsage[] = [];
    const reportUsage = async (usage: GeminiUsage) => {
      seen.push(usage);
    };
    const blocked = createGeminiClient({
      apiKey: 'k',
      fetch: (async () => jsonResponse({ promptFeedback: { blockReason: 'SAFETY' }, usageMetadata: { promptTokenCount: 9 } })) as unknown as typeof fetch,
      reportUsage,
    });
    await blocked.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }]);
    const empty = createGeminiClient({
      apiKey: 'k',
      fetch: (async () => jsonResponse({ candidates: [{ content: { parts: [{ text: '{"answer":"hi"}' }] } }] })) as unknown as typeof fetch,
      reportUsage,
    });
    await empty.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }]);
    expect(seen).toEqual([{ model: 'gemini-3.8-flash', inputTokens: 9, outputTokens: 0, searches: 0 }]);
  });

  it('does not report an error response, which Google does not bill', async () => {
    const reportUsage = vi.fn(async () => {});
    const client = createGeminiClient({
      apiKey: 'k',
      fetch: (async () => jsonResponse({ error: {} }, 429)) as unknown as typeof fetch,
      reportUsage,
    });
    await expect(client.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }])).rejects.toThrow('429');
    expect(reportUsage).not.toHaveBeenCalled();
  });

  it('a failing reporter never changes the answer', async () => {
    const client = createGeminiClient({
      apiKey: 'k',
      fetch: (async () => answer()) as unknown as typeof fetch,
      reportUsage: async () => {
        throw new Error('boom');
      },
    });
    await expect(client.generate('sys', [{ role: 'user', parts: [{ text: 'hi' }] }])).resolves.toMatchObject({ text: '{"answer":"hi"}' });
  });
});

describe('aiConsoleReporter', () => {
  it('is off without a key', () => {
    expect(aiConsoleReporter({ key: undefined })).toBeUndefined();
    expect(aiConsoleReporter({ key: '  ' })).toBeUndefined();
  });

  it('posts counts only with the bearer key, and fits the ingest contract', async () => {
    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => new Response('{}'));
    const report = aiConsoleReporter({ key: 'aic_test', fetch: fetchMock as unknown as typeof fetch, now: () => 1_765_000_000_000 })!;
    await report({ model: 'gemini-3.8-flash', inputTokens: 10, outputTokens: 5, searches: 3 });
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(AI_CONSOLE_ENDPOINT);
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer aic_test');
    const { events } = JSON.parse(init.body as string);
    expect(events).toHaveLength(1);
    const { id, ...rest } = events[0];
    // The ingest contract (ai-console src/worker/ingest.ts): keep in step.
    expect(id).toMatch(/^[A-Za-z0-9._:-]{1,128}$/);
    expect(rest).toEqual({
      at: 1_765_000_000_000,
      feature: 'help',
      provider: 'google',
      model: 'gemini-3.8-flash',
      calls: 1,
      metrics: { input_tokens: 10, output_tokens: 5, searches: 3 },
    });
  });

  it('never throws when AI Console is down', async () => {
    const report = aiConsoleReporter({
      key: 'aic_test',
      fetch: (async () => {
        throw new Error('offline');
      }) as unknown as typeof fetch,
    })!;
    await expect(report({ model: 'm', inputTokens: 1, outputTokens: 1, searches: 0 })).resolves.toBeUndefined();
  });
});

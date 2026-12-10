import { test, describe, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { GoogleGenAI } from '@google/genai';
import {
  resolveGeminiModel,
  DEFAULT_GEMINI_MODEL,
  ALLOWED_GEMINI_MODELS,
  GEMINI_EMBEDDING_MODEL,
} from '../services/geminiModels.js';
import { GeminiAdapter, LocalDharmaFallbackAdapter, ResilientAIProvider } from '../adapters/aiAdapter.js';

const realFetch = globalThis.fetch;

const mockGeminiFetch = (calls, payload) => async (url, init) => {
  calls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
  return new Response(JSON.stringify(payload), {
    status: 200,
    headers: { 'content-type': 'application/json' },
  });
};

describe('Gemini model registry', () => {
  test('defaults to a current model and maps retired names onto it', () => {
    assert.equal(resolveGeminiModel(undefined), DEFAULT_GEMINI_MODEL);
    assert.equal(resolveGeminiModel('gemini-2.5-flash'), DEFAULT_GEMINI_MODEL);
    assert.equal(resolveGeminiModel('gemini-1.5-pro'), DEFAULT_GEMINI_MODEL);
    assert.ok(ALLOWED_GEMINI_MODELS.includes(DEFAULT_GEMINI_MODEL));
    for (const m of ALLOWED_GEMINI_MODELS) assert.equal(resolveGeminiModel(m), m);
  });

  test('rejects unknown models', () => {
    assert.equal(resolveGeminiModel('some-other-model'), null);
  });

  test('uses a non-retired embedding model', () => {
    assert.notEqual(GEMINI_EMBEDDING_MODEL, 'text-embedding-004');
    assert.notEqual(GEMINI_EMBEDDING_MODEL, 'embedding-001');
  });
});

describe('@google/genai client (no network)', () => {
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  test('exposes the models API used by aiService', () => {
    const ai = new GoogleGenAI({ apiKey: 'test-key' });
    assert.equal(typeof ai.models.generateContent, 'function');
    assert.equal(typeof ai.models.generateContentStream, 'function');
    assert.equal(typeof ai.models.embedContent, 'function');
  });

  test('GeminiAdapter sends the current default model and returns response text', async () => {
    const calls = [];
    globalThis.fetch = mockGeminiFetch(calls, {
      candidates: [{ content: { role: 'model', parts: [{ text: 'Hari Om' }] }, finishReason: 'STOP' }],
    });
    const result = await new GeminiAdapter('test-key').generateCompletion('What is Dharma?');
    assert.equal(result.text, 'Hari Om');
    assert.equal(result.model, DEFAULT_GEMINI_MODEL);
    assert.equal(calls.length, 1);
    assert.match(calls[0].url, new RegExp(`models/${DEFAULT_GEMINI_MODEL}:generateContent`));
    assert.ok(calls[0].body.systemInstruction, 'system instruction is sent server-side');
  });

  test('ResilientAIProvider falls back to local guidance when no key is configured', async () => {
    const provider = new ResilientAIProvider(new GeminiAdapter(undefined), new LocalDharmaFallbackAdapter());
    const result = await provider.generateCompletion('What is Dharma?');
    assert.equal(result.provider, 'Local Dharma Knowledge');
  });
});

describe('aiService without an API key', () => {
  test('generateContent and streamContent fail cleanly instead of crashing', async (t) => {
    if (process.env.GEMINI_API_KEY || process.env.API_KEY) {
      t.skip('an API key is configured in this environment');
      return;
    }
    const { aiService } = await import('../services/aiService.js');

    await assert.rejects(
      () => aiService.generateContent({ contents: 'What is Dharma?' }, { ip: 'test' }),
      (err) => err.statusCode === 500 || err.status === 500 || /not configured/i.test(err.message),
    );

    const outcome = await new Promise((resolve) => {
      aiService.streamContent(
        { query: 'What is Dharma?', history: [] },
        { ip: 'test' },
        () => resolve('chunk'),
        () => resolve('done'),
        (err) => resolve(err),
      );
    });
    assert.ok(outcome instanceof Error);
    assert.match(outcome.message, /not configured/i);
  });
});

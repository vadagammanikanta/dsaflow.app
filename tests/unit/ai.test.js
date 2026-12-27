import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_GROQ_MODELS,
  callGroqWithFallback,
  runGroqChat,
  verifyGroqApiKey,
} from '../../api/_lib/ai.js';

const originalFetch = globalThis.fetch;
const originalGroqModel = process.env.GROQ_MODEL;
const originalGroqKey = process.env.GROQ_API_KEY;

afterEach(() => {
  globalThis.fetch = originalFetch;
  if (originalGroqModel === undefined) delete process.env.GROQ_MODEL;
  else process.env.GROQ_MODEL = originalGroqModel;
  if (originalGroqKey === undefined) delete process.env.GROQ_API_KEY;
  else process.env.GROQ_API_KEY = originalGroqKey;
});

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

describe('Groq model fallback', () => {
  it('starts with an active production model before legacy fallbacks', () => {
    assert.equal(DEFAULT_GROQ_MODELS[0], 'openai/gpt-oss-120b');
    assert.ok(DEFAULT_GROQ_MODELS.includes('openai/gpt-oss-20b'));
  });

  it('tries process.env.GROQ_MODEL first and falls back on 404 model errors', async () => {
    process.env.GROQ_MODEL = 'llama-3.3-70b-versatile';
    const attemptedModels = [];

    globalThis.fetch = async (url, init) => {
      assert.equal(url, 'https://api.groq.com/openai/v1/chat/completions');
      const payload = JSON.parse(init.body);
      attemptedModels.push(payload.model);

      if (payload.model === 'llama-3.3-70b-versatile') {
        return jsonResponse(404, {
          error: { message: 'The model llama-3.3-70b-versatile does not exist or you do not have access to it.' },
        });
      }

      return jsonResponse(200, {
        model: payload.model,
        choices: [{ message: { content: 'Use a hash map for O(N) lookup.' } }],
        usage: { total_tokens: 42 },
      });
    };

    const result = await callGroqWithFallback({
      apiKey: 'gsk_test_key',
      messages: [{ role: 'user', content: 'Explain Two Sum' }],
    });

    assert.equal(result.ok, true);
    assert.deepEqual(attemptedModels, ['llama-3.3-70b-versatile', 'openai/gpt-oss-120b']);
    assert.equal(result.model, 'openai/gpt-oss-120b');
  });

  it('dynamically discovers a non-audio chat model from /openai/v1/models when presets fail', async () => {
    delete process.env.GROQ_MODEL;
    const calls = [];

    globalThis.fetch = async (url, init) => {
      calls.push({ url, body: init?.body ? JSON.parse(init.body) : null });

      if (url === 'https://api.groq.com/openai/v1/models') {
        return jsonResponse(200, {
          data: [
            { id: 'whisper-large-v3' },
            { id: 'meta-llama/llama-guard-4-12b' },
            { id: 'canopylabs/orpheus-v1-english' },
            { id: 'groq/active-chat-model' },
          ],
        });
      }

      const model = JSON.parse(init.body).model;
      if (model === 'groq/active-chat-model') {
        return jsonResponse(200, {
          model,
          choices: [{ message: { content: 'Discovered model reply' } }],
        });
      }

      return jsonResponse(404, {
        error: { message: `The model ${model} does not exist or you do not have access to it.` },
      });
    };

    const result = await runGroqChat({
      customApiKey: 'gsk_test_key',
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(result.statusCode, 200);
    assert.equal(result.body.model, 'groq/active-chat-model');
    assert.equal(result.body.reply, 'Discovered model reply');
    assert.ok(calls.some(c => c.url === 'https://api.groq.com/openai/v1/models'));
  });

  it('stops immediately without fallback on 401 unauthorized errors', async () => {
    delete process.env.GROQ_MODEL;
    let fetchCount = 0;

    globalThis.fetch = async () => {
      fetchCount += 1;
      return jsonResponse(401, {
        error: { message: 'Invalid API Key' },
      });
    };

    const result = await callGroqWithFallback({
      apiKey: 'gsk_bad_key',
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(result.ok, false);
    assert.equal(result.statusCode, 401);
    assert.equal(result.error, 'Groq API Error: Invalid API Key');
    assert.equal(fetchCount, 1);
  });

  it('stops immediately without fallback on 429 rate-limit errors', async () => {
    delete process.env.GROQ_MODEL;
    let fetchCount = 0;

    globalThis.fetch = async () => {
      fetchCount += 1;
      return jsonResponse(429, {
        error: { message: 'Rate limit reached' },
      });
    };

    const result = await callGroqWithFallback({
      apiKey: 'gsk_rate_limited',
      messages: [{ role: 'user', content: 'Hi' }],
    });

    assert.equal(result.ok, false);
    assert.equal(result.statusCode, 429);
    assert.equal(result.error, 'Groq API Error: Rate limit reached');
    assert.equal(fetchCount, 1);
  });
});

describe('verifyGroqApiKey (BYOK zero-token check)', () => {
  it('rejects keys missing gsk_ prefix without calling Groq', async () => {
    let called = false;
    globalThis.fetch = async () => { called = true; return jsonResponse(200, {}); };

    const result = await verifyGroqApiKey('sk_not_groq_key_1234567890');
    assert.equal(result.statusCode, 400);
    assert.equal(result.body.valid, false);
    assert.equal(called, false);
  });

  it('returns valid=true with modelCount on 200 OK from /openai/v1/models', async () => {
    globalThis.fetch = async (url, init) => {
      assert.equal(url, 'https://api.groq.com/openai/v1/models');
      assert.equal(init.method, 'GET');
      return jsonResponse(200, { data: [{ id: 'openai/gpt-oss-120b' }, { id: 'openai/gpt-oss-20b' }] });
    };

    const result = await verifyGroqApiKey('gsk_valid_test_key_1234567890');
    assert.equal(result.statusCode, 200);
    assert.equal(result.body.valid, true);
    assert.equal(result.body.modelCount, 2);
  });

  it('returns 401 on invalid or revoked Groq key', async () => {
    globalThis.fetch = async () => jsonResponse(401, { error: { message: 'Invalid API Key' } });

    const result = await verifyGroqApiKey('gsk_revoked_test_key_1234567890');
    assert.equal(result.statusCode, 401);
    assert.equal(result.body.valid, false);
  });
});

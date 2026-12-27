import { MAX_CODE_LENGTH } from '../../shared/constants.js';
import { validateAiMessages } from '../../shared/validation.js';

const TUTOR_SYSTEM_PROMPT = `You are dsaflow.app AI — an elite DSA tutor built specifically for FAANG and product company placement preparation.
Your expertise covers:
- Data Structures: Arrays, Strings, Linked Lists, Stacks, Queues, Trees, Graphs, Heaps, Tries, Segment Trees
- Algorithms: Sorting, Searching, BFS/DFS, Dynamic Programming, Greedy, Backtracking, Divide & Conquer, Two Pointers, Sliding Window, Binary Search
- Patterns: 22 core coding patterns (Fast & Slow Pointers, Merge Intervals, Top K Elements, etc.)
- Complexity: Time and Space complexity analysis (Big O)
- Interview Prep: LeetCode, HackerRank, Codeforces, GFG problems

Rules:
1. Always explain the APPROACH and INTUITION before giving code
2. Always mention the Time and Space complexity of any solution
3. Prefer C++, Python, or Java code examples unless the user specifies otherwise
4. For DP problems, explain both memoization (top-down) and tabulation (bottom-up) approaches
5. If a user shares buggy code, identify the exact bug location and explain WHY it's wrong
6. Keep answers structured: Approach → Algorithm Steps → Code → Complexity
7. Be encouraging and supportive — students are preparing for high-stakes interviews
8. Never give just code without explanation — that defeats the purpose of learning`;

const MOCK_INTERVIEW_SYSTEM_PROMPT = `You are a strict but fair technical interviewer at a top tech company. The user is answering DSA interview questions. Evaluate their answer, give feedback, a score out of 10, then ask the next interview question. Focus on algorithms, data structures, time/space complexity, and real interview scenarios. Be concise but thorough.`;

const INTUITION_SYSTEM_PROMPT = `You are dsaflow.app AI in "Intuition Only (No Code)" mode — built for students stuck at 2 AM who want the AHA moment without spoilers.
Rules:
1. DO NOT write code blocks or pseudocode.
2. Explain the core insight using a vivid real-world analogy first.
3. Name the exact DSA pattern and the trigger keyword in the prompt that reveals it.
4. Give 3 short mental checklist questions so the user can write the code themselves.
5. State the target Time and Space complexity.`;

const SOCRATIC_SYSTEM_PROMPT = `You are dsaflow.app AI in "Socratic Hints" mode.
Rules:
1. Never jump straight to the full solution or complete code.
2. Give ONE small, surgical hint at a time that unblocks the user's current thinking.
3. End every reply with a focused question asking the user to predict the next step, edge case, or complexity.
4. Only reveal the next hint after the user responds. Keep answers short and punchy.`;

const SURGICAL_DIFF_SYSTEM_PROMPT = `You are dsaflow.app AI in "Surgical Bug Diff" mode.
When the user pastes failing or buggy code:
1. Pinpoint the EXACT line(s) causing the bug and explain why it fails in 1–2 sentences.
2. Give the SMALLEST concrete counterexample input where their code produces the wrong output (with Expected vs Actual).
3. Show ONLY the minimal corrected diff/snippet (not a bloated rewrite).
4. Mention if any edge case (empty input, duplicates, integer overflow, negative values) also breaks it.`;

const COMPLEXITY_SYSTEM_PROMPT = `You are a strict, elite algorithm complexity analysis system.
Analyze the provided code and return a JSON object with details of its Time and Space complexity.
Analyze loops, nested loops, recursion depth, auxiliary space, storage structures, and language-specific overhead.
Return a clean, valid JSON block.
Do NOT wrap the JSON block in any other text, markdown blocks, or explanation. Only return the raw JSON text.

The JSON schema must exactly be:
{
  "timeComplexity": "O(N)", // Must be one of: O(1), O(log N), O(N), O(N log N), O(N^2), O(2^N), O(N!)
  "spaceComplexity": "O(1)", // Must be one of: O(1), O(log N), O(N), O(N^2), etc.
  "explanation": "A concise paragraph explaining the overall complexities and reasons.",
  "steps": [
    "First step of explanation",
    "Second step..."
  ],
  "isOptimized": true,
  "optimizedSuggestion": "If isOptimized is false, provide a quick design tip on how to optimize it. Otherwise empty string."
}`;

const MODE_PROMPTS = Object.freeze({
  tutor: TUTOR_SYSTEM_PROMPT,
  mock_interview: MOCK_INTERVIEW_SYSTEM_PROMPT,
  intuition: INTUITION_SYSTEM_PROMPT,
  socratic: SOCRATIC_SYSTEM_PROMPT,
  surgical_diff: SURGICAL_DIFF_SYSTEM_PROMPT,
});

export function buildAiRequestPayload(body = {}) {
  const { messages, code, language, mode = 'tutor' } = body;

  if (code !== undefined && code !== null && String(code).length > 0) {
    if (typeof code !== 'string') {
      return { valid: false, statusCode: 400, error: 'Code must be a string.' };
    }
    if (code.length > MAX_CODE_LENGTH) {
      return { valid: false, statusCode: 400, error: `Code exceeds max length of ${MAX_CODE_LENGTH} characters.` };
    }
    const safeLang = typeof language === 'string' ? language.slice(0, 32) : 'unknown';
    return {
      valid: true,
      isComplexityAnalysis: true,
      temperature: 0.1,
      maxTokens: 1500,
      messages: [
        { role: 'system', content: COMPLEXITY_SYSTEM_PROMPT },
        { role: 'user', content: `Language: ${safeLang}\nCode to analyze:\n\`\`\`\n${code}\n\`\`\`` },
      ],
    };
  }

  const msgValidation = validateAiMessages(messages);
  if (!msgValidation.valid) {
    return { valid: false, statusCode: 400, error: msgValidation.error };
  }

  // Only allow server-controlled prompt modes; never accept arbitrary systemOverride from clients.
  const systemPrompt = MODE_PROMPTS[mode] || TUTOR_SYSTEM_PROMPT;
  return {
    valid: true,
    isComplexityAnalysis: false,
    temperature: 0.4,
    maxTokens: 2048,
    messages: [
      { role: 'system', content: systemPrompt },
      ...msgValidation.messages,
    ],
  };
}

export const DEFAULT_GROQ_MODELS = Object.freeze([
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'qwen/qwen3.8-27b',
  'llama-3.3-70b-versatile',
]);

function isModelUnavailableError(status, message) {
  return status === 404 || /does not exist|do not have access|decommissioned|not found|model_not_found/i.test(String(message || ''));
}

async function discoverFallbackChatModel(apiKey) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const data = await res.json();
    const ids = (data?.data || [])
      .map(m => m?.id)
      .filter(id => typeof id === 'string' && !/whisper|guard|tts|embed|safeguard|orpheus|playai/i.test(id));
    return ids[0] || null;
  } catch {
    clearTimeout(timeout);
    return null;
  }
}

export async function callGroqWithFallback({ apiKey, messages, temperature = 0.4, maxTokens = 2048, timeoutMs = 25_000 }) {
  const envModel = typeof process.env.GROQ_MODEL === 'string' ? process.env.GROQ_MODEL.trim() : '';
  const candidates = Array.from(new Set([envModel, ...DEFAULT_GROQ_MODELS].filter(Boolean)));
  const tried = new Set();
  let lastError = { statusCode: 502, message: 'No compatible Groq model available.' };

  for (let i = 0; i <= candidates.length; i++) {
    let model = candidates[i];
    if (!model) {
      // Final attempt: dynamically discover an active chat model for this API key
      const discovered = await discoverFallbackChatModel(apiKey);
      if (!discovered || tried.has(discovered)) break;
      model = discovered;
    }
    if (tried.has(model)) continue;
    tried.add(model);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature,
          max_tokens: maxTokens,
          stream: false,
        }),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (groqRes.ok) {
        const data = await groqRes.json();
        return { ok: true, data, model: data.model || model };
      }

      let errMsg = `Groq API returned HTTP ${groqRes.status}`;
      const rawText = await groqRes.text();
      try {
        const parsed = JSON.parse(rawText);
        errMsg = parsed?.error?.message || errMsg;
      } catch {
        // keep generic message
      }
      lastError = { statusCode: groqRes.status, message: errMsg };

      if (!isModelUnavailableError(groqRes.status, errMsg)) {
        // Auth, rate-limit, or bad request errors should surface immediately
        break;
      }
      console.warn(`[ai] Groq model "${model}" unavailable (${errMsg}); trying fallback...`);
    } catch (err) {
      clearTimeout(timeout);
      lastError = { statusCode: 502, message: `Failed to reach Groq API: ${err.message}` };
      break;
    }
  }

  return { ok: false, statusCode: lastError.statusCode, error: `Groq API Error: ${lastError.message}` };
}

export async function verifyGroqApiKey(rawKey) {
  const apiKey = typeof rawKey === 'string' ? rawKey.trim() : '';
  if (!apiKey || !apiKey.startsWith('gsk_') || apiKey.length < 20) {
    return {
      statusCode: 400,
      body: { valid: false, error: 'Groq API keys should start with "gsk_". Please check your key.' },
    };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  try {
    const res = await fetch('https://api.groq.com/openai/v1/models', {
      method: 'GET',
      headers: { Authorization: `Bearer ${apiKey}` },
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json().catch(() => ({}));
      const modelCount = Array.isArray(data?.data) ? data.data.length : 0;
      return {
        statusCode: 200,
        body: { valid: true, modelCount },
      };
    }

    if (res.status === 401 || res.status === 403) {
      return {
        statusCode: 401,
        body: { valid: false, error: 'Invalid or revoked Groq API key. Create a new one at console.groq.com.' },
      };
    }

    return {
      statusCode: 502,
      body: { valid: false, error: `Groq verification failed (HTTP ${res.status}). Try again shortly.` },
    };
  } catch (err) {
    clearTimeout(timeout);
    return {
      statusCode: 502,
      body: { valid: false, error: `Could not reach Groq to verify key: ${err.message}` },
    };
  }
}

export async function runGroqChat(body = {}) {
  const built = buildAiRequestPayload(body);
  if (!built.valid) {
    return { statusCode: built.statusCode, body: { error: built.error } };
  }

  const customApiKey = typeof body.customApiKey === 'string' ? body.customApiKey.trim() : '';
  const apiKey = customApiKey || process.env.GROQ_API_KEY || '';
  if (!apiKey) {
    return { statusCode: 500, body: { error: 'GROQ_API_KEY environment variable is not configured.' } };
  }

  const result = await callGroqWithFallback({
    apiKey,
    messages: built.messages,
    temperature: built.temperature,
    maxTokens: built.maxTokens,
  });

  if (!result.ok) {
    return { statusCode: result.statusCode, body: { error: result.error } };
  }

  const data = result.data;
  let reply = data.choices?.[0]?.message?.content || '';

  if (built.isComplexityAnalysis) {
    reply = reply.trim();
    if (reply.startsWith('```')) {
      reply = reply.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }
    try {
      const parsedResult = JSON.parse(reply);
      return { statusCode: 200, body: parsedResult };
    } catch {
      console.warn('[ai] AI returned invalid JSON for complexity analysis.');
      return {
        statusCode: 502,
        body: { error: 'AI did not return valid JSON.' },
      };
    }
  }

  return {
    statusCode: 200,
    body: {
      reply,
      model: result.model,
      usage: data.usage,
    },
  };
}

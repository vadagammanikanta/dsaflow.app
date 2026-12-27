import { parseAllowedProblemUrl, validateImportedProblem } from '../shared/validation.js';
import { callGroqWithFallback } from './_lib/ai.js';
import { optionalAuth } from './_lib/auth.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const body = ensureObjectBody(req);
  const parsed = parseAllowedProblemUrl(body.url);
  if (!parsed.valid) {
    return res.status(400).json({ error: parsed.error });
  }

  const user = await optionalAuth(req);
  const limit = await checkRateLimit({
    namespace: 'import_problem',
    key: user ? `uid:${user.uid}` : `ip:${getClientIp(req)}`,
    maxRequests: 10,
    windowMs: 15 * 60 * 1000,
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Too many import requests. Please wait before importing more problems.' });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: 'GROQ_API_KEY environment variable is not configured.' });
  }

  const systemPrompt = `You are a helper that converts any LeetCode or GeeksforGeeks problem into a strict JSON payload matching this exact format:
{
  "id": "slug-name-lowercase",
  "title": "Problem Title",
  "difficulty": "Easy" | "Intermediate" | "Advanced",
  "category": "Topic Name",
  "content": "Full markdown description including Examples and Constraints",
  "starterCode": {
    "javascript": "Starter function signature for JS",
    "python": "Starter signature for Python",
    "cpp": "Starter signature for C++ class Solution",
    "java": "Starter signature for Java class Solution"
  },
  "drivers": {
    "javascript": "Full driver code that reads input from standard input (stdin), parses arguments, calls the starter function, and prints output.",
    "python": "Full driver code that reads from sys.stdin, parses parameters, calls the function, and prints output.",
    "cpp": "Full driver code in C++ with main() reading from std::cin, calling Solution class, and printing result.",
    "java": "Full driver code in Java public class Main with main() reading from BufferedReader, calling Solution class, and printing result."
  },
  "testCases": [
    { "input": "First test case stdin", "expectedOutput": "Expected stdout", "isHidden": false },
    { "input": "Second test case stdin", "expectedOutput": "Expected stdout", "isHidden": false }
  ]
}

Output MUST be ONLY the raw JSON string. Do not wrap in markdown code fences.`;

  try {
    const groqResult = await callGroqWithFallback({
      apiKey,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `Import the problem from URL: ${parsed.url} (extracted slug: ${parsed.slug})` },
      ],
      temperature: 0.1,
      maxTokens: 4000,
      timeoutMs: 30_000,
    });

    if (!groqResult.ok) {
      return res.status(groqResult.statusCode).json({ error: groqResult.error });
    }

    const data = groqResult.data;
    let reply = (data.choices?.[0]?.message?.content || '').trim();
    if (reply.startsWith('```')) {
      reply = reply.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }

    let rawProblem;
    try {
      rawProblem = JSON.parse(reply);
    } catch {
      return res.status(502).json({ error: 'Failed to generate valid JSON structure for the problem. Please try again.' });
    }

    const validated = validateImportedProblem(rawProblem);
    if (!validated.valid) {
      return res.status(502).json({
        error: `Generated problem failed schema validation: ${validated.error}`,
      });
    }

    return res.status(200).json({
      success: true,
      problem: validated.problem,
      notice: 'AI-generated problem draft — review description and test cases before relying on results.',
    });
  } catch (err) {
    console.error('[import-problem] Error:', err.message);
    return res.status(500).json({ error: `Import failed: ${err.message}` });
  }
}

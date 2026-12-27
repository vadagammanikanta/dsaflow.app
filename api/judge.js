import { MAX_CODE_LENGTH } from '../shared/constants.js';
import { executeOnWandbox } from './_lib/compiler.js';
import { ensureObjectBody, getClientIp, handlePreflight } from './_lib/http.js';
import { getServerProblemById } from './_lib/problems.js';
import { applyRateLimitHeaders, checkRateLimit } from './_lib/rateLimit.js';

export default async function handler(req, res) {
  if (handlePreflight(req, res, ['POST'])) return;

  const limit = await checkRateLimit({
    namespace: 'judge',
    key: getClientIp(req),
    maxRequests: 20,
    windowMs: 60 * 1000,
    useFirestore: false,
  });
  applyRateLimitHeaders(res, limit);
  if (!limit.allowed) {
    return res.status(429).json({ error: 'Judging rate limit exceeded. Please slow down.' });
  }

  const body = ensureObjectBody(req);
  const { problemId, language, code, includeHidden = true } = body;

  if (!problemId || !language || !code || typeof code !== 'string') {
    return res.status(400).json({ error: 'Missing problemId, language, or code.' });
  }
  if (code.length > MAX_CODE_LENGTH) {
    return res.status(400).json({ error: `Code exceeds max length of ${MAX_CODE_LENGTH} characters.` });
  }

  const problem = getServerProblemById(String(problemId));
  if (!problem) {
    return res.status(404).json({ error: `Unknown problem: ${problemId}` });
  }

  const langKey = String(language).toLowerCase();
  const driver = problem.drivers[langKey];
  if (!driver) {
    return res.status(400).json({ error: `Language "${language}" is not supported for problem "${problemId}".` });
  }

  const casesToRun = includeHidden
    ? problem.allTestCases
    : problem.allTestCases.filter(tc => !tc.isHidden);

  const publicResults = [];
  let publicPassed = 0;
  let publicTotal = 0;
  let hiddenPassed = 0;
  let hiddenTotal = 0;
  let totalPassed = 0;
  let compilationError = null;

  for (let i = 0; i < casesToRun.length; i++) {
    const tc = casesToRun[i];
    const exec = await executeOnWandbox({
      language: langKey,
      code,
      driver,
      stdin: tc.input,
    });

    if (exec.statusCode !== 200) {
      return res.status(exec.statusCode).json(exec.body);
    }

    const resBody = exec.body;
    if (resBody.status === 'Compilation Error') {
      compilationError = resBody.error || resBody.stderr || 'Compilation failed';
      // Stop early on compile error; count totals without leaking hidden details.
      for (const rem of casesToRun) {
        if (rem.isHidden) hiddenTotal++;
        else publicTotal++;
      }
      break;
    }

    const actual = String(resBody.output || '').trim();
    const expected = String(tc.expectedOutput || '').trim();
    const passed = Boolean(resBody.success) && actual === expected;

    if (passed) totalPassed++;

    if (tc.isHidden) {
      hiddenTotal++;
      if (passed) hiddenPassed++;
    } else {
      publicTotal++;
      if (passed) publicPassed++;
      publicResults.push({
        caseNumber: publicTotal,
        passed,
        status: passed ? 'Passed' : (resBody.success ? 'Wrong Answer' : (resBody.status || 'Runtime Error')),
        input: tc.input,
        expectedOutput: expected,
        actualOutput: actual,
        error: resBody.success ? '' : (resBody.error || resBody.stderr || ''),
      });
    }
  }

  const allPassed = !compilationError && totalPassed === casesToRun.length;

  // NEVER return hidden inputs or hidden expected outputs!
  return res.status(200).json({
    success: true,
    problemId: problem.id,
    allPassed,
    status: compilationError ? 'Compilation Error' : (allPassed ? 'Accepted' : 'Failed'),
    compilationError,
    passedCount: totalPassed,
    totalCount: casesToRun.length,
    public: {
      passed: publicPassed,
      total: publicTotal,
      results: publicResults,
    },
    hidden: {
      passed: hiddenPassed,
      total: hiddenTotal,
    },
  });
}

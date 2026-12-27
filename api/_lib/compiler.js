import { COMPILER_MAP, MAX_CODE_LENGTH, MAX_STDIN_LENGTH } from '../../shared/constants.js';

/**
 * Assemble a valid Java compilation unit from user code + driver code.
 * - Hoists and deduplicates all `import ...;` statements to the top (before class declarations).
 * - Removes `package ...;` declarations if accidentally included.
 * - When `targetPublicClass` is provided (e.g. `'prog'` for Wandbox), renames the driver's
 *   `public class <Name>` to `public class prog` while keeping helper classes package-private.
 */
export function assembleJavaCompilationUnit(userCode, driverCode = '', { targetPublicClass = 'prog' } = {}) {
  const combinedParts = [String(userCode || ''), String(driverCode || '')].filter(Boolean);
  const imports = new Set();
  const bodySections = [];

  for (const part of combinedParts) {
    const lines = part.replace(/\r\n/g, '\n').split('\n');
    const kept = [];
    for (const line of lines) {
      const trimmed = line.trim();
      if (/^package\s+[\w.]+\s*;\s*$/.test(trimmed)) {
        continue;
      }
      if (/^import\s+(?:static\s+)?[\w.*]+\s*;\s*$/.test(trimmed)) {
        imports.add(trimmed.replace(/\s+/g, ' '));
        continue;
      }
      kept.push(line);
    }
    const section = kept.join('\n').trim();
    if (section) bodySections.push(section);
  }

  let body = bodySections.join('\n\n');

  if (targetPublicClass) {
    // Only one public top-level class is allowed per Java compilation unit.
    // Prefer renaming the class that contains `public static void main`, otherwise the last public class.
    const publicClassMatches = [...body.matchAll(/\bpublic\s+class\s+(\w+)/g)];
    if (publicClassMatches.length === 1) {
      body = body.replace(/\bpublic\s+class\s+(\w+)/, `public class ${targetPublicClass}`);
    } else if (publicClassMatches.length > 1) {
      let chosenIndex = publicClassMatches.length - 1;
      for (let i = 0; i < publicClassMatches.length; i++) {
        const start = publicClassMatches[i].index;
        const end = i + 1 < publicClassMatches.length ? publicClassMatches[i + 1].index : body.length;
        if (/public\s+static\s+void\s+main\s*\(/.test(body.slice(start, end))) {
          chosenIndex = i;
          break;
        }
      }
      // Rewrite from end to start so indices remain valid.
      for (let i = publicClassMatches.length - 1; i >= 0; i--) {
        const m = publicClassMatches[i];
        const replacement = i === chosenIndex
          ? `public class ${targetPublicClass}`
          : `class ${m[1]}`;
        body = body.slice(0, m.index) + replacement + body.slice(m.index + m[0].length);
      }
    }
  }

  const importBlock = Array.from(imports).sort().join('\n');
  return importBlock ? `${importBlock}\n\n${body}\n` : `${body}\n`;
}

/**
 * Assemble complete source code for a given language.
 */
export function assembleSourceCode({ language, code, driver = '', forWandbox = true }) {
  const normalized = String(language || '').toLowerCase();
  if (normalized === 'java') {
    return assembleJavaCompilationUnit(code, driver, {
      targetPublicClass: forWandbox ? 'prog' : null,
    });
  }
  if (driver && String(driver).trim().length > 0) {
    return `${code}\n\n${driver}`;
  }
  return String(code || '');
}

/**
 * Execute code via Wandbox with bounded retries and timeout.
 */
export async function executeOnWandbox({ language, code, driver = '', stdin = '' }) {
  if (!language || !code || typeof code !== 'string') {
    return { statusCode: 400, body: { error: 'Missing language or code' } };
  }
  if (code.length > MAX_CODE_LENGTH) {
    return { statusCode: 400, body: { error: `Code exceeds maximum length of ${MAX_CODE_LENGTH} characters.` } };
  }
  if (typeof driver === 'string' && driver.length > MAX_CODE_LENGTH) {
    return { statusCode: 400, body: { error: 'Driver code exceeds maximum allowed length.' } };
  }
  const safeStdin = typeof stdin === 'string' ? stdin : '';
  if (safeStdin.length > MAX_STDIN_LENGTH) {
    return { statusCode: 400, body: { error: `Input exceeds maximum length of ${MAX_STDIN_LENGTH} characters.` } };
  }

  const normalizedKey = String(language).toLowerCase();
  const compiler = COMPILER_MAP[normalizedKey];
  if (!compiler) {
    return { statusCode: 400, body: { error: `Unsupported language: ${language}` } };
  }

  const fullContent = assembleSourceCode({
    language: normalizedKey,
    code,
    driver,
    forWandbox: true,
  });

  const wandboxPayload = {
    compiler,
    code: fullContent,
    stdin: safeStdin,
  };

  let data = null;
  const attempts = 3;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);
    try {
      const wandboxRes = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(wandboxPayload),
        signal: controller.signal,
      });
      clearTimeout(timeout);

      if (!wandboxRes.ok) {
        throw new Error(`Wandbox returned HTTP ${wandboxRes.status}`);
      }

      data = await wandboxRes.json();

      const isTransientError = data.program_error && (
        data.program_error.includes('OCI runtime error') ||
        data.program_error.includes('Resource temporarily unavailable') ||
        data.status === '126'
      );

      if (isTransientError && attempt < attempts) {
        await new Promise(r => setTimeout(r, 500));
        continue;
      }
      break;
    } catch (err) {
      clearTimeout(timeout);
      if (attempt === attempts) {
        console.error('[compiler] Wandbox exhausted retries:', err.message);
        return {
          statusCode: 502,
          body: { error: `Compiler service error: ${err.message}` },
        };
      }
      await new Promise(r => setTimeout(r, 500));
    }
  }

  const hasCompileError = data.compiler_error && data.compiler_error.trim().length > 0;
  if (hasCompileError) {
    return {
      statusCode: 200,
      body: {
        success: false,
        status: 'Compilation Error',
        output: data.compiler_error || '',
        error: data.compiler_error || 'Compilation failed',
        stderr: data.compiler_error || '',
      },
    };
  }

  const success = data.status === '0';
  return {
    statusCode: 200,
    body: {
      success,
      status: success ? 'Success' : 'Runtime Error',
      output: data.program_output || data.program_message || '',
      stdout: data.program_output || '',
      stderr: data.program_error || '',
      error: success ? '' : (data.program_error || 'Process exited with non-zero status'),
    },
  };
}

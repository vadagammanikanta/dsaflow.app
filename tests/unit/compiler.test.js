import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { assembleJavaCompilationUnit } from '../../api/_lib/compiler.js';
import { getServerProblemById, listServerProblemIds } from '../../api/_lib/problems.js';
import { publicProblems } from '../../shared/problems.public.js';

function isJavacAvailable() {
  try {
    execFileSync('javac', ['-version'], { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

describe('api/_lib/compiler Java assembly', () => {
  it('hoists and deduplicates imports before all class declarations', () => {
    const userCode = `import java.util.HashMap;\nclass Solution {\n  int f() { return new HashMap<>().size(); }\n}`;
    const driver = `import java.util.HashMap;\nimport java.io.BufferedReader;\npublic class Main {\n  public static void main(String[] args) {}\n}`;

    const assembled = assembleJavaCompilationUnit(userCode, driver, { targetPublicClass: 'prog' });
    const firstClassIdx = assembled.indexOf('class ');
    const lastImportIdx = assembled.lastIndexOf('import ');

    assert.ok(lastImportIdx >= 0 && lastImportIdx < firstClassIdx, 'All imports must precede class declarations');
    assert.equal(assembled.match(/import java\.util\.HashMap;/g)?.length, 1, 'Duplicate imports must be deduplicated');
    assert.ok(assembled.includes('public class prog'), 'Driver public class should be renamed to prog for Wandbox');
  });

  it('compiles all three built-in Java Arena templates with javac', { skip: !isJavacAvailable() }, () => {
    const ids = listServerProblemIds();
    assert.equal(ids.length, 3);

    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'dsaflow-javac-'));
    try {
      for (const id of ids) {
        const problem = getServerProblemById(id);
        assert.ok(problem, `Expected server problem ${id}`);

        const dir = path.join(tmpRoot, id);
        fs.mkdirSync(dir, { recursive: true });

        const source = assembleJavaCompilationUnit(
          problem.starterCode.java,
          problem.drivers.java,
          { targetPublicClass: 'Main' }
        );
        const filePath = path.join(dir, 'Main.java');
        fs.writeFileSync(filePath, source, 'utf8');

        execFileSync('javac', [filePath], { stdio: 'pipe' });
      }
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });

  it('keeps hidden test cases off the public problem catalog and fixes reverse-string expected output', () => {
    for (const pub of publicProblems) {
      assert.equal(
        pub.testCases.some(tc => tc.isHidden),
        false,
        `Public problem ${pub.id} must not expose hidden test cases`
      );
      assert.equal(pub.drivers, undefined, `Public problem ${pub.id} must not bundle server drivers`);
    }

    const rev = getServerProblemById('reverse-string');
    const hidden = rev.allTestCases.find(tc => tc.isHidden);
    assert.equal(hidden.input, '"dsaflow.app"');
    assert.equal(hidden.expectedOutput, '"ppa.wolfasd"');
  });
});

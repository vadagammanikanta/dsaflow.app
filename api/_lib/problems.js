// Server-side authoritative problem definitions INCLUDING hidden test cases and drivers.
// Never imported by frontend code.

import { publicProblems } from '../../shared/problems.public.js';

const serverExtras = {
  'two-sum': {
    drivers: {
      javascript: `
// --- JS Driver ---
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim().split('\\n');
if (input.length >= 2) {
  const nums = JSON.parse(input[0]);
  const target = parseInt(input[1], 10);
  console.log(JSON.stringify(twoSum(nums, target)));
}
`,
      python: `
# --- Python Driver ---
import sys
import json
lines = sys.stdin.read().splitlines()
if len(lines) >= 2:
    nums = json.loads(lines[0])
    target = int(lines[1])
    print(json.dumps(twoSum(nums, target)))
`,
      cpp: `
// --- C++ Driver ---
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>

int main() {
    std::string line1, line2;
    if (std::getline(std::cin, line1) && std::getline(std::cin, line2)) {
        line1.erase(std::remove(line1.begin(), line1.end(), '['), line1.end());
        line1.erase(std::remove(line1.begin(), line1.end(), ']'), line1.end());
        std::stringstream ss(line1);
        std::vector<int> nums;
        int val;
        while (ss >> val) {
            nums.push_back(val);
            if (ss.peek() == ',') ss.ignore();
        }
        int target = std::stoi(line2);
        Solution sol;
        std::vector<int> res = sol.twoSum(nums, target);
        std::cout << "[";
        for (size_t i = 0; i < res.size(); ++i) {
            std::cout << res[i] << (i + 1 < res.size() ? "," : "");
        }
        std::cout << "]" << std::endl;
    }
    return 0;
}
`,
      java: `
// --- Java Driver ---
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line1 = br.readLine();
        String line2 = br.readLine();
        if (line1 != null && line2 != null) {
            line1 = line1.replace("[", "").replace("]", "");
            String[] parts = line1.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            int target = Integer.parseInt(line2.trim());
            Solution sol = new Solution();
            int[] res = sol.twoSum(nums, target);
            System.out.println(Arrays.toString(res).replace(" ", ""));
        }
    }
}
`,
    },
    hiddenTestCases: [
      { input: '[3,3]\n6', expectedOutput: '[0,1]', isHidden: true },
    ],
  },
  'reverse-string': {
    drivers: {
      javascript: `
// --- JS Driver ---
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim();
if (input) {
  const s = JSON.parse(input);
  console.log(JSON.stringify(reverseString(s)));
}
`,
      python: `
# --- Python Driver ---
import sys
import json
input_str = sys.stdin.read().strip()
if input_str:
    s = json.loads(input_str)
    print(json.dumps(reverseString(s)))
`,
      cpp: `
// --- C++ Driver ---
#include <iostream>
#include <string>

int main() {
    std::string line;
    if (std::getline(std::cin, line)) {
        if (line.size() >= 2 && line.front() == '"' && line.back() == '"') {
            line = line.substr(1, line.size() - 2);
        }
        Solution sol;
        std::cout << "\\"" << sol.reverseString(line) << "\\"" << std::endl;
    }
    return 0;
}
`,
      java: `
// --- Java Driver ---
import java.io.BufferedReader;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            line = line.replace("\\"", "");
            Solution sol = new Solution();
            System.out.println("\\"" + sol.reverseString(line) + "\\"");
        }
    }
}
`,
    },
    hiddenTestCases: [
      // Fixed expected output: reverse of "dsaflow.app" is "ppa.wolfasd" (was "wolf.asd").
      { input: '"dsaflow.app"', expectedOutput: '"ppa.wolfasd"', isHidden: true },
    ],
  },
  'valid-parentheses': {
    drivers: {
      javascript: `
// --- JS Driver ---
const fs = require('fs');
const input = fs.readFileSync(0, 'utf-8').trim();
if (input) {
  const s = JSON.parse(input);
  console.log(isValid(s) ? "true" : "false");
}
`,
      python: `
# --- Python Driver ---
import sys
import json
input_str = sys.stdin.read().strip()
if input_str:
    s = json.loads(input_str)
    print("true" if isValid(s) else "false")
`,
      cpp: `
// --- C++ Driver ---
#include <iostream>
#include <string>

int main() {
    std::string line;
    if (std::getline(std::cin, line)) {
        if (line.size() >= 2 && line.front() == '"' && line.back() == '"') {
            line = line.substr(1, line.size() - 2);
        }
        Solution sol;
        std::cout << (sol.isValid(line) ? "true" : "false") << std::endl;
    }
    return 0;
}
`,
      java: `
// --- Java Driver ---
import java.io.BufferedReader;
import java.io.InputStreamReader;

public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            line = line.replace("\\"", "");
            Solution sol = new Solution();
            System.out.println(sol.isValid(line) ? "true" : "false");
        }
    }
}
`,
    },
    hiddenTestCases: [
      { input: '"{[]}"', expectedOutput: 'true', isHidden: true },
    ],
  },
  'best-time-to-buy-and-sell-stock': {
    drivers: {
      javascript: `const fs = require('fs');\nconst nums = JSON.parse(fs.readFileSync(0, 'utf-8').trim());\nconsole.log(String(maxProfit(nums)));`,
      python: `import sys, json\nprices = json.loads(sys.stdin.read().strip())\nprint(maxProfit(prices))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <algorithm>\nint main() {\n    std::string line;\n    if (std::getline(std::cin, line)) {\n        line.erase(std::remove(line.begin(), line.end(), '['), line.end());\n        line.erase(std::remove(line.begin(), line.end(), ']'), line.end());\n        std::stringstream ss(line); std::vector<int> p; int v;\n        while (ss >> v) { p.push_back(v); if (ss.peek() == ',') ss.ignore(); }\n        Solution sol; std::cout << sol.maxProfit(p) << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String line = br.readLine();\n        if (line != null) {\n            String[] parts = line.replaceAll("[\\\\[\\\\]\\\\s]", "").split(",");\n            int[] prices = parts[0].isEmpty() ? new int[0] : new int[parts.length];\n            for (int i = 0; i < parts.length && !parts[0].isEmpty(); i++) prices[i] = Integer.parseInt(parts[i]);\n            System.out.println(new Solution().maxProfit(prices));\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '[2,4,1,7]', expectedOutput: '6', isHidden: true },
    ],
  },
  'contains-duplicate': {
    drivers: {
      javascript: `const fs = require('fs');\nconst nums = JSON.parse(fs.readFileSync(0, 'utf-8').trim());\nconsole.log(containsDuplicate(nums) ? 'true' : 'false');`,
      python: `import sys, json\nnums = json.loads(sys.stdin.read().strip())\nprint('true' if containsDuplicate(nums) else 'false')`,
      cpp: `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <algorithm>\nint main() {\n    std::string line;\n    if (std::getline(std::cin, line)) {\n        line.erase(std::remove(line.begin(), line.end(), '['), line.end());\n        line.erase(std::remove(line.begin(), line.end(), ']'), line.end());\n        std::stringstream ss(line); std::vector<int> n; int v;\n        while (ss >> v) { n.push_back(v); if (ss.peek() == ',') ss.ignore(); }\n        Solution sol; std::cout << (sol.containsDuplicate(n) ? "true" : "false") << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String line = br.readLine();\n        if (line != null) {\n            String[] parts = line.replaceAll("[\\\\[\\\\]\\\\s]", "").split(",");\n            int[] nums = parts[0].isEmpty() ? new int[0] : new int[parts.length];\n            for (int i = 0; i < parts.length && !parts[0].isEmpty(); i++) nums[i] = Integer.parseInt(parts[i]);\n            System.out.println(new Solution().containsDuplicate(nums) ? "true" : "false");\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '[1,1,1,3,3,4,3,2,4,2]', expectedOutput: 'true', isHidden: true },
    ],
  },
  'maximum-subarray': {
    drivers: {
      javascript: `const fs = require('fs');\nconst nums = JSON.parse(fs.readFileSync(0, 'utf-8').trim());\nconsole.log(String(maxSubArray(nums)));`,
      python: `import sys, json\nnums = json.loads(sys.stdin.read().strip())\nprint(maxSubArray(nums))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <algorithm>\nint main() {\n    std::string line;\n    if (std::getline(std::cin, line)) {\n        line.erase(std::remove(line.begin(), line.end(), '['), line.end());\n        line.erase(std::remove(line.begin(), line.end(), ']'), line.end());\n        std::stringstream ss(line); std::vector<int> n; int v;\n        while (ss >> v) { n.push_back(v); if (ss.peek() == ',') ss.ignore(); }\n        Solution sol; std::cout << sol.maxSubArray(n) << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String line = br.readLine();\n        if (line != null) {\n            String[] parts = line.replaceAll("[\\\\[\\\\]\\\\s]", "").split(",");\n            int[] nums = parts[0].isEmpty() ? new int[0] : new int[parts.length];\n            for (int i = 0; i < parts.length && !parts[0].isEmpty(); i++) nums[i] = Integer.parseInt(parts[i]);\n            System.out.println(new Solution().maxSubArray(nums));\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '[5,4,-1,7,8]', expectedOutput: '23', isHidden: true },
    ],
  },
  'valid-anagram': {
    drivers: {
      javascript: `const fs = require('fs');\nconst lines = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconsole.log(isAnagram(JSON.parse(lines[0]), JSON.parse(lines[1])) ? 'true' : 'false');`,
      python: `import sys, json\nlines = sys.stdin.read().splitlines()\nprint('true' if isAnagram(json.loads(lines[0]), json.loads(lines[1])) else 'false')`,
      cpp: `#include <iostream>\n#include <string>\nint main() {\n    std::string s, t;\n    if (std::getline(std::cin, s) && std::getline(std::cin, t)) {\n        if (s.size() >= 2 && s.front() == '"') s = s.substr(1, s.size() - 2);\n        if (t.size() >= 2 && t.front() == '"') t = t.substr(1, t.size() - 2);\n        Solution sol; std::cout << (sol.isAnagram(s, t) ? "true" : "false") << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String s = br.readLine();\n        String t = br.readLine();\n        if (s != null && t != null) {\n            s = s.replace("\\"", "");\n            t = t.replace("\\"", "");\n            System.out.println(new Solution().isAnagram(s, t) ? "true" : "false");\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '"listen"\n"silent"', expectedOutput: 'true', isHidden: true },
    ],
  },
  'binary-search': {
    drivers: {
      javascript: `const fs = require('fs');\nconst lines = fs.readFileSync(0, 'utf-8').trim().split('\\n');\nconsole.log(String(search(JSON.parse(lines[0]), parseInt(lines[1], 10))));`,
      python: `import sys, json\nlines = sys.stdin.read().splitlines()\nprint(search(json.loads(lines[0]), int(lines[1])))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <algorithm>\nint main() {\n    std::string l1, l2;\n    if (std::getline(std::cin, l1) && std::getline(std::cin, l2)) {\n        l1.erase(std::remove(l1.begin(), l1.end(), '['), l1.end());\n        l1.erase(std::remove(l1.begin(), l1.end(), ']'), l1.end());\n        std::stringstream ss(l1); std::vector<int> n; int v;\n        while (ss >> v) { n.push_back(v); if (ss.peek() == ',') ss.ignore(); }\n        Solution sol; std::cout << sol.search(n, std::stoi(l2)) << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String l1 = br.readLine();\n        String l2 = br.readLine();\n        if (l1 != null && l2 != null) {\n            String[] parts = l1.replaceAll("[\\\\[\\\\]\\\\s]", "").split(",");\n            int[] nums = parts[0].isEmpty() ? new int[0] : new int[parts.length];\n            for (int i = 0; i < parts.length && !parts[0].isEmpty(); i++) nums[i] = Integer.parseInt(parts[i]);\n            System.out.println(new Solution().search(nums, Integer.parseInt(l2.trim())));
        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '[5]\n5', expectedOutput: '0', isHidden: true },
    ],
  },
  'climbing-stairs': {
    drivers: {
      javascript: `const fs = require('fs');\nconst n = parseInt(fs.readFileSync(0, 'utf-8').trim(), 10);\nconsole.log(String(climbStairs(n)));`,
      python: `import sys\nprint(climbStairs(int(sys.stdin.read().strip())))`,
      cpp: `#include <iostream>\nint main() {\n    int n = 0;\n    if (std::cin >> n) {\n        Solution sol; std::cout << sol.climbStairs(n) << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String line = br.readLine();\n        if (line != null) {\n            System.out.println(new Solution().climbStairs(Integer.parseInt(line.trim())));\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '5', expectedOutput: '8', isHidden: true },
    ],
  },
  'product-of-array-except-self': {
    drivers: {
      javascript: `const fs = require('fs');\nconst nums = JSON.parse(fs.readFileSync(0, 'utf-8').trim());\nconsole.log(JSON.stringify(productExceptSelf(nums)));`,
      python: `import sys, json\nnums = json.loads(sys.stdin.read().strip())\nprint(json.dumps(productExceptSelf(nums), separators=(',', ':')))`,
      cpp: `#include <iostream>\n#include <vector>\n#include <sstream>\n#include <algorithm>\nint main() {\n    std::string line;\n    if (std::getline(std::cin, line)) {\n        line.erase(std::remove(line.begin(), line.end(), '['), line.end());\n        line.erase(std::remove(line.begin(), line.end(), ']'), line.end());\n        std::stringstream ss(line); std::vector<int> n; int v;\n        while (ss >> v) { n.push_back(v); if (ss.peek() == ',') ss.ignore(); }\n        Solution sol; std::vector<int> res = sol.productExceptSelf(n);\n        std::cout << "[";\n        for (size_t i = 0; i < res.size(); ++i) std::cout << res[i] << (i + 1 < res.size() ? "," : "");\n        std::cout << "]" << std::endl;\n    }\n    return 0;\n}`,
      java: `import java.io.BufferedReader;\nimport java.io.InputStreamReader;\npublic class Main {\n    public static void main(String[] args) throws Exception {\n        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));\n        String line = br.readLine();\n        if (line != null) {\n            String[] parts = line.replaceAll("[\\\\[\\\\]\\\\s]", "").split(",");\n            int[] nums = parts[0].isEmpty() ? new int[0] : new int[parts.length];\n            for (int i = 0; i < parts.length && !parts[0].isEmpty(); i++) nums[i] = Integer.parseInt(parts[i]);\n            int[] res = new Solution().productExceptSelf(nums);\n            StringBuilder sb = new StringBuilder("[");\n            for (int i = 0; i < res.length; i++) {\n                if (i > 0) sb.append(",");\n                sb.append(res[i]);\n            }\n            sb.append("]");\n            System.out.println(sb.toString());\n        }\n    }\n}`,
    },
    hiddenTestCases: [
      { input: '[2,3,4,5]', expectedOutput: '[60,40,30,24]', isHidden: true },
    ],
  },
};

export function getServerProblemById(problemId) {
  const pub = publicProblems.find(p => p.id === problemId);
  const extra = serverExtras[problemId];
  if (!pub || !extra) return null;
  return {
    ...pub,
    drivers: extra.drivers,
    allTestCases: [...pub.testCases, ...extra.hiddenTestCases],
  };
}

export function listServerProblemIds() {
  return publicProblems.map(p => p.id);
}

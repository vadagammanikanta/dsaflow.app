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

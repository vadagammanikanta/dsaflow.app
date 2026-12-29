// Public problem catalog exposed to the browser.
// Hidden test cases and their expected outputs live ONLY on the backend (api/_lib/problems.js).

export const publicProblems = [
  {
    id: 'two-sum',
    title: 'Two Sum',
    difficulty: 'Easy',
    category: 'Arrays',
    hiddenTestCount: 1,
    content: `# Two Sum

Given an array of integers \`nums\` and an integer \`target\`, return *indices of the two numbers such that they add up to \`target\`*.

You may assume that each input would have ***exactly* one solution**, and you may not use the *same* element twice.

You can return the answer in any order.

### Basic Syntax (Hints)
- **JavaScript**: Use a \`Map\` or two nested loops.
- **Python**: Use a dictionary \`{}\` for O(N) lookup.
- **C++**: Use \`std::unordered_map\` or nested loops.
- **Java**: Use \`HashMap\` or brute force.

### Example 1
**Input**: \`nums = [2,7,11,15], target = 9\`
**Output**: \`[0,1]\`
**Explanation**: Because nums[0] + nums[1] == 9, we return [0, 1].
`,
    starterCode: {
      javascript: `// JavaScript Boilerplate
function twoSum(nums, target) {
    // Write your code here
    
}`,
      python: `# Python Boilerplate
def twoSum(nums, target):
    # Write your code here
    pass`,
      cpp: `// C++ Boilerplate
#include <vector>
#include <unordered_map>

class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        // Write your code here
        return {};
    }
};`,
      java: `// Java Boilerplate
import java.util.HashMap;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        // Write your code here
        return new int[]{};
    }
}`,
    },
    testCases: [
      { input: '[2,7,11,15]\n9', expectedOutput: '[0,1]', isHidden: false },
      { input: '[3,2,4]\n6', expectedOutput: '[1,2]', isHidden: false },
    ],
  },
  {
    id: 'reverse-string',
    title: 'Reverse String',
    difficulty: 'Easy',
    category: 'Strings',
    hiddenTestCount: 1,
    content: `# Reverse String

Write a function that reverses a string. The input string is given as a string \`s\`.

You must return the reversed string.

### Basic Syntax (Hints)
- **JavaScript**: Use \`split('').reverse().join('')\` or a two-pointer approach.
- **Python**: Use string slicing \`s[::-1]\` or a list approach.
- **C++**: Use \`std::reverse(s.begin(), s.end())\`.
- **Java**: Use \`StringBuilder(s).reverse().toString()\`.

### Example 1
**Input**: \`s = "hello"\`
**Output**: \`"olleh"\`
`,
    starterCode: {
      javascript: `// JavaScript Boilerplate
function reverseString(s) {
    // Write your code here
    
}`,
      python: `# Python Boilerplate
def reverseString(s):
    # Write your code here
    pass`,
      cpp: `// C++ Boilerplate
#include <string>
#include <algorithm>

class Solution {
public:
    std::string reverseString(std::string s) {
        // Write your code here
        return "";
    }
};`,
      java: `// Java Boilerplate
class Solution {
    public String reverseString(String s) {
        // Write your code here
        return "";
    }
}`,
    },
    testCases: [
      { input: '"hello"', expectedOutput: '"olleh"', isHidden: false },
      { input: '"Hannah"', expectedOutput: '"hannaH"', isHidden: false },
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    difficulty: 'Easy',
    category: 'Stack',
    hiddenTestCount: 1,
    content: `# Valid Parentheses

Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.

### Example 1
**Input**: \`s = "()"\`
**Output**: \`true\`

### Example 2
**Input**: \`s = "()[]{}"\`
**Output**: \`true\`

### Example 3
**Input**: \`s = "(]"\`
**Output**: \`false\`
`,
    starterCode: {
      javascript: `// JavaScript Boilerplate
function isValid(s) {
    // Write your code here
    
}`,
      python: `# Python Boilerplate
def isValid(s):
    # Write your code here
    pass`,
      cpp: `// C++ Boilerplate
#include <string>
#include <stack>

class Solution {
public:
    bool isValid(std::string s) {
        // Write your code here
        return false;
    }
};`,
      java: `// Java Boilerplate
import java.util.Stack;

class Solution {
    public boolean isValid(String s) {
        // Write your code here
        return false;
    }
}`,
    },
    testCases: [
      { input: '"()"', expectedOutput: 'true', isHidden: false },
      { input: '"()[]{}"', expectedOutput: 'true', isHidden: false },
      { input: '"(]"', expectedOutput: 'false', isHidden: false },
    ],
  },
  {
    id: 'best-time-to-buy-and-sell-stock',
    title: 'Best Time to Buy and Sell Stock',
    difficulty: 'Easy',
    category: 'Sliding Window',
    hiddenTestCount: 1,
    content: `# Best Time to Buy and Sell Stock

You are given an array \`prices\` where \`prices[i]\` is the price of a given stock on the \`i\`-th day.

Maximize your profit by choosing a **single day** to buy one stock and choosing a **different day in the future** to sell it. Return the maximum profit you can achieve (or \`0\` if none).

### Example 1
**Input**: \`prices = [7,1,5,3,6,4]\`
**Output**: \`5\`
`,
    starterCode: {
      javascript: `function maxProfit(prices) {\n    // Write your code here\n    return 0;\n}`,
      python: `def maxProfit(prices):\n    # Write your code here\n    return 0`,
      cpp: `#include <vector>\n#include <algorithm>\n\nclass Solution {\npublic:\n    int maxProfit(std::vector<int>& prices) {\n        return 0;\n    }\n};`,
      java: `class Solution {\n    public int maxProfit(int[] prices) {\n        return 0;\n    }\n}`,
    },
    testCases: [
      { input: '[7,1,5,3,6,4]', expectedOutput: '5', isHidden: false },
      { input: '[7,6,4,3,1]', expectedOutput: '0', isHidden: false },
    ],
  },
  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    difficulty: 'Easy',
    category: 'Arrays',
    hiddenTestCount: 1,
    content: `# Contains Duplicate

Given an integer array \`nums\`, return \`true\` if any value appears **at least twice** in the array, and return \`false\` if every element is distinct.

### Example 1
**Input**: \`nums = [1,2,3,1]\`
**Output**: \`true\`
`,
    starterCode: {
      javascript: `function containsDuplicate(nums) {\n    // Write your code here\n    return false;\n}`,
      python: `def containsDuplicate(nums):\n    # Write your code here\n    return False`,
      cpp: `#include <vector>\n#include <unordered_set>\n\nclass Solution {\npublic:\n    bool containsDuplicate(std::vector<int>& nums) {\n        return false;\n    }\n};`,
      java: `import java.util.HashSet;\n\nclass Solution {\n    public boolean containsDuplicate(int[] nums) {\n        return false;\n    }\n}`,
    },
    testCases: [
      { input: '[1,2,3,1]', expectedOutput: 'true', isHidden: false },
      { input: '[1,2,3,4]', expectedOutput: 'false', isHidden: false },
    ],
  },
  {
    id: 'maximum-subarray',
    title: 'Maximum Subarray',
    difficulty: 'Medium',
    category: 'Dynamic Programming',
    hiddenTestCount: 1,
    content: `# Maximum Subarray

Given an integer array \`nums\`, find the contiguous subarray with the largest sum, and return its sum.

### Example 1
**Input**: \`nums = [-2,1,-3,4,-1,2,1,-5,4]\`
**Output**: \`6\`
`,
    starterCode: {
      javascript: `function maxSubArray(nums) {\n    // Write your code here\n    return 0;\n}`,
      python: `def maxSubArray(nums):\n    # Write your code here\n    return 0`,
      cpp: `#include <vector>\n#include <algorithm>\n\nclass Solution {\npublic:\n    int maxSubArray(std::vector<int>& nums) {\n        return 0;\n    }\n};`,
      java: `class Solution {\n    public int maxSubArray(int[] nums) {\n        return 0;\n    }\n}`,
    },
    testCases: [
      { input: '[-2,1,-3,4,-1,2,1,-5,4]', expectedOutput: '6', isHidden: false },
      { input: '[1]', expectedOutput: '1', isHidden: false },
    ],
  },
  {
    id: 'valid-anagram',
    title: 'Valid Anagram',
    difficulty: 'Easy',
    category: 'Strings',
    hiddenTestCount: 1,
    content: `# Valid Anagram

Given two strings \`s\` and \`t\`, return \`true\` if \`t\` is an anagram of \`s\`, and \`false\` otherwise.

### Example 1
**Input**: \`s = "anagram", t = "nagaram"\`
**Output**: \`true\`
`,
    starterCode: {
      javascript: `function isAnagram(s, t) {\n    // Write your code here\n    return false;\n}`,
      python: `def isAnagram(s, t):\n    # Write your code here\n    return False`,
      cpp: `#include <string>\n\nclass Solution {\npublic:\n    bool isAnagram(std::string s, std::string t) {\n        return false;\n    }\n};`,
      java: `class Solution {\n    public boolean isAnagram(String s, String t) {\n        return false;\n    }\n}`,
    },
    testCases: [
      { input: '"anagram"\n"nagaram"', expectedOutput: 'true', isHidden: false },
      { input: '"rat"\n"car"', expectedOutput: 'false', isHidden: false },
    ],
  },
  {
    id: 'binary-search',
    title: 'Binary Search',
    difficulty: 'Easy',
    category: 'Binary Search',
    hiddenTestCount: 1,
    content: `# Binary Search

Given a sorted array of integers \`nums\` and an integer \`target\`, return \`target\`'s index if found, otherwise return \`-1\`. Must run in \`O(log n)\` time.

### Example 1
**Input**: \`nums = [-1,0,3,5,9,12], target = 9\`
**Output**: \`4\`
`,
    starterCode: {
      javascript: `function search(nums, target) {\n    // Write your code here\n    return -1;\n}`,
      python: `def search(nums, target):\n    # Write your code here\n    return -1`,
      cpp: `#include <vector>\n\nclass Solution {\npublic:\n    int search(std::vector<int>& nums, int target) {\n        return -1;\n    }\n};`,
      java: `class Solution {\n    public int search(int[] nums, int target) {\n        return -1;\n    }\n}`,
    },
    testCases: [
      { input: '[-1,0,3,5,9,12]\n9', expectedOutput: '4', isHidden: false },
      { input: '[-1,0,3,5,9,12]\n2', expectedOutput: '-1', isHidden: false },
    ],
  },
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    difficulty: 'Easy',
    category: 'Dynamic Programming',
    hiddenTestCount: 1,
    content: `# Climbing Stairs

You are climbing a staircase that takes \`n\` steps to reach the top. Each time you can climb \`1\` or \`2\` steps. Return how many distinct ways you can climb to the top.

### Example 1
**Input**: \`n = 3\`
**Output**: \`3\`
`,
    starterCode: {
      javascript: `function climbStairs(n) {\n    // Write your code here\n    return 0;\n}`,
      python: `def climbStairs(n):\n    # Write your code here\n    return 0`,
      cpp: `class Solution {\npublic:\n    int climbStairs(int n) {\n        return 0;\n    }\n};`,
      java: `class Solution {\n    public int climbStairs(int n) {\n        return 0;\n    }\n}`,
    },
    testCases: [
      { input: '2', expectedOutput: '2', isHidden: false },
      { input: '3', expectedOutput: '3', isHidden: false },
    ],
  },
  {
    id: 'product-of-array-except-self',
    title: 'Product of Array Except Self',
    difficulty: 'Medium',
    category: 'Arrays',
    hiddenTestCount: 1,
    content: `# Product of Array Except Self

Given an integer array \`nums\`, return an array \`answer\` such that \`answer[i]\` equals the product of all elements of \`nums\` except \`nums[i]\`, in \`O(n)\` time without using division.

### Example 1
**Input**: \`nums = [1,2,3,4]\`
**Output**: \`[24,12,8,6]\`
`,
    starterCode: {
      javascript: `function productExceptSelf(nums) {\n    // Write your code here\n    return [];\n}`,
      python: `def productExceptSelf(nums):\n    # Write your code here\n    return []`,
      cpp: `#include <vector>\n\nclass Solution {\npublic:\n    std::vector<int> productExceptSelf(std::vector<int>& nums) {\n        return {};\n    }\n};`,
      java: `class Solution {\n    public int[] productExceptSelf(int[] nums) {\n        return new int[]{};\n    }\n}`,
    },
    testCases: [
      { input: '[1,2,3,4]', expectedOutput: '[24,12,8,6]', isHidden: false },
      { input: '[-1,1,0,-3,3]', expectedOutput: '[0,0,9,0,0]', isHidden: false },
    ],
  },
];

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
];

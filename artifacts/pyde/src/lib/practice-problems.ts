// Made by a script that computes every expected answer from a reference solution. Do not edit by hand.
export type Args = unknown[];
export type Example = { args: Args; expected: unknown; explain: string };
/** A hidden test gives its arguments, or a Python expression that builds them (for big inputs). */
export type HiddenTest = { args?: Args; make?: string; expected: unknown };
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type Problem = {
  id: string; title: string; topic: string; difficulty: Difficulty; fn: string; statement: string; hint: string;
  starter: string; examples: Example[]; hidden: HiddenTest[]; limitMs: number; unordered?: boolean;
};

export const problems: Problem[] = [
 {
  "id": "sum-of-digits",
  "title": "Sum of digits",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "sum_of_digits",
  "statement": "Given a whole number n, return the sum of its digits. For a negative number, ignore the minus sign.",
  "hint": "Use n % 10 to get the last digit and n // 10 to drop it, or loop over str(n).",
  "starter": "def sum_of_digits(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     1234
    ],
    "expected": 10,
    "explain": "1 + 2 + 3 + 4 = 10"
   },
   {
    "args": [
     -507
    ],
    "expected": 12,
    "explain": "5 + 0 + 7 = 12"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     9
    ],
    "expected": 9
   },
   {
    "args": [
     1000000
    ],
    "expected": 1
   },
   {
    "args": [
     987654321
    ],
    "expected": 45
   },
   {
    "args": [
     -1
    ],
    "expected": 1
   },
   {
    "args": [
     11111111111111
    ],
    "expected": 14
   },
   {
    "args": [
     40404
    ],
    "expected": 12
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "is-prime",
  "title": "Prime check",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_prime",
  "statement": "Return True if n is a prime number, else False. A prime is greater than 1 and divisible only by 1 and itself.",
  "hint": "Only check divisors up to the square root of n.",
  "starter": "def is_prime(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     7
    ],
    "expected": true,
    "explain": "7 has no divisors other than 1 and 7"
   },
   {
    "args": [
     12
    ],
    "expected": false,
    "explain": "12 = 2 × 6"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": false
   },
   {
    "args": [
     1
    ],
    "expected": false
   },
   {
    "args": [
     2
    ],
    "expected": true
   },
   {
    "args": [
     3
    ],
    "expected": true
   },
   {
    "args": [
     4
    ],
    "expected": false
   },
   {
    "args": [
     97
    ],
    "expected": true
   },
   {
    "args": [
     100
    ],
    "expected": false
   },
   {
    "args": [
     7919
    ],
    "expected": true
   },
   {
    "args": [
     1000003
    ],
    "expected": true
   },
   {
    "args": [
     999999000001
    ],
    "expected": true
   },
   {
    "args": [
     -7
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "reverse-number",
  "title": "Reverse a number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "reverse_number",
  "statement": "Return n with its digits reversed. Keep the sign: -123 becomes -321. Leading zeros disappear: 1200 becomes 21.",
  "hint": "",
  "starter": "def reverse_number(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     1234
    ],
    "expected": 4321,
    "explain": ""
   },
   {
    "args": [
     -560
    ],
    "expected": -65,
    "explain": "reversed digits are 065, which is 65"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     7
    ],
    "expected": 7
   },
   {
    "args": [
     10
    ],
    "expected": 1
   },
   {
    "args": [
     1200
    ],
    "expected": 21
   },
   {
    "args": [
     -1
    ],
    "expected": -1
   },
   {
    "args": [
     -90
    ],
    "expected": -9
   },
   {
    "args": [
     123456789
    ],
    "expected": 987654321
   },
   {
    "args": [
     1000000001
    ],
    "expected": 1000000001
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "armstrong-number",
  "title": "Armstrong number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_armstrong",
  "statement": "A number is an Armstrong number if the sum of its digits, each raised to the power of the number of digits, equals the number. 153 = 1³ + 5³ + 3³. Return True or False.",
  "hint": "",
  "starter": "def is_armstrong(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     153
    ],
    "expected": true,
    "explain": "1 + 125 + 27 = 153"
   },
   {
    "args": [
     123
    ],
    "expected": false,
    "explain": "1 + 8 + 27 = 36"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": true
   },
   {
    "args": [
     1
    ],
    "expected": true
   },
   {
    "args": [
     9
    ],
    "expected": true
   },
   {
    "args": [
     10
    ],
    "expected": false
   },
   {
    "args": [
     370
    ],
    "expected": true
   },
   {
    "args": [
     371
    ],
    "expected": true
   },
   {
    "args": [
     407
    ],
    "expected": true
   },
   {
    "args": [
     9474
    ],
    "expected": true
   },
   {
    "args": [
     9475
    ],
    "expected": false
   },
   {
    "args": [
     54748
    ],
    "expected": true
   },
   {
    "args": [
     100
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "gcd-lcm",
  "title": "GCD and LCM",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "gcd_lcm",
  "statement": "Given two positive whole numbers a and b, return a list [gcd, lcm]: their greatest common divisor and least common multiple.",
  "hint": "Euclid: gcd(a, b) = gcd(b, a % b). Then lcm = a * b // gcd.",
  "starter": "def gcd_lcm(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     12,
     18
    ],
    "expected": [
     6,
     36
    ],
    "explain": "gcd 6, lcm 36"
   },
   {
    "args": [
     7,
     5
    ],
    "expected": [
     1,
     35
    ],
    "explain": "no common factor, so gcd is 1"
   }
  ],
  "hidden": [
   {
    "args": [
     1,
     1
    ],
    "expected": [
     1,
     1
    ]
   },
   {
    "args": [
     10,
     10
    ],
    "expected": [
     10,
     10
    ]
   },
   {
    "args": [
     21,
     6
    ],
    "expected": [
     3,
     42
    ]
   },
   {
    "args": [
     100,
     75
    ],
    "expected": [
     25,
     300
    ]
   },
   {
    "args": [
     17,
     289
    ],
    "expected": [
     17,
     289
    ]
   },
   {
    "args": [
     123456,
     7890
    ],
    "expected": [
     6,
     162344640
    ]
   },
   {
    "args": [
     1,
     999983
    ],
    "expected": [
     1,
     999983
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "fizzbuzz",
  "title": "FizzBuzz",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "fizzbuzz",
  "statement": "Return a list of strings for the numbers 1 to n. Use \"Fizz\" for multiples of 3, \"Buzz\" for multiples of 5, \"FizzBuzz\" for multiples of both, and the number itself (as a string) otherwise.",
  "hint": "",
  "starter": "def fizzbuzz(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     5
    ],
    "expected": [
     "1",
     "2",
     "Fizz",
     "4",
     "Buzz"
    ],
    "explain": ""
   },
   {
    "args": [
     15
    ],
    "expected": [
     "1",
     "2",
     "Fizz",
     "4",
     "Buzz",
     "Fizz",
     "7",
     "8",
     "Fizz",
     "Buzz",
     "11",
     "Fizz",
     "13",
     "14",
     "FizzBuzz"
    ],
    "explain": "the last one is a multiple of both"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": [
     "1"
    ]
   },
   {
    "args": [
     0
    ],
    "expected": []
   },
   {
    "args": [
     3
    ],
    "expected": [
     "1",
     "2",
     "Fizz"
    ]
   },
   {
    "args": [
     30
    ],
    "expected": [
     "1",
     "2",
     "Fizz",
     "4",
     "Buzz",
     "Fizz",
     "7",
     "8",
     "Fizz",
     "Buzz",
     "11",
     "Fizz",
     "13",
     "14",
     "FizzBuzz",
     "16",
     "17",
     "Fizz",
     "19",
     "Buzz",
     "Fizz",
     "22",
     "23",
     "Fizz",
     "Buzz",
     "26",
     "Fizz",
     "28",
     "29",
     "FizzBuzz"
    ]
   },
   {
    "args": [
     100
    ],
    "expected": [
     "1",
     "2",
     "Fizz",
     "4",
     "Buzz",
     "Fizz",
     "7",
     "8",
     "Fizz",
     "Buzz",
     "11",
     "Fizz",
     "13",
     "14",
     "FizzBuzz",
     "16",
     "17",
     "Fizz",
     "19",
     "Buzz",
     "Fizz",
     "22",
     "23",
     "Fizz",
     "Buzz",
     "26",
     "Fizz",
     "28",
     "29",
     "FizzBuzz",
     "31",
     "32",
     "Fizz",
     "34",
     "Buzz",
     "Fizz",
     "37",
     "38",
     "Fizz",
     "Buzz",
     "41",
     "Fizz",
     "43",
     "44",
     "FizzBuzz",
     "46",
     "47",
     "Fizz",
     "49",
     "Buzz",
     "Fizz",
     "52",
     "53",
     "Fizz",
     "Buzz",
     "56",
     "Fizz",
     "58",
     "59",
     "FizzBuzz",
     "61",
     "62",
     "Fizz",
     "64",
     "Buzz",
     "Fizz",
     "67",
     "68",
     "Fizz",
     "Buzz",
     "71",
     "Fizz",
     "73",
     "74",
     "FizzBuzz",
     "76",
     "77",
     "Fizz",
     "79",
     "Buzz",
     "Fizz",
     "82",
     "83",
     "Fizz",
     "Buzz",
     "86",
     "Fizz",
     "88",
     "89",
     "FizzBuzz",
     "91",
     "92",
     "Fizz",
     "94",
     "Buzz",
     "Fizz",
     "97",
     "98",
     "Fizz",
     "Buzz"
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "count-primes",
  "title": "Count primes up to n",
  "topic": "Math",
  "difficulty": "Medium",
  "fn": "count_primes",
  "statement": "Return how many prime numbers are between 1 and n, including n. Some hidden tests use a large n, so a slow check of every number may run out of time.",
  "hint": "Sieve of Eratosthenes: cross out multiples of each prime instead of testing each number.",
  "starter": "def count_primes(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     10
    ],
    "expected": 4,
    "explain": "2, 3, 5 and 7"
   },
   {
    "args": [
     2
    ],
    "expected": 1,
    "explain": "just 2"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     1
    ],
    "expected": 0
   },
   {
    "args": [
     3
    ],
    "expected": 2
   },
   {
    "args": [
     100
    ],
    "expected": 25
   },
   {
    "args": [
     1000
    ],
    "expected": 168
   },
   {
    "args": [
     7919
    ],
    "expected": 1000
   },
   {
    "make": "[1000000]",
    "expected": 78498
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "decimal-to-binary",
  "title": "Decimal to binary",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "to_binary",
  "statement": "Given a whole number n ≥ 0, return its binary form as a string, with no \"0b\" in front.",
  "hint": "Keep dividing by 2 and collect the remainders, then reverse them.",
  "starter": "def to_binary(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     5
    ],
    "expected": "101",
    "explain": "5 = 4 + 1 = 101"
   },
   {
    "args": [
     0
    ],
    "expected": "0",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": "1"
   },
   {
    "args": [
     2
    ],
    "expected": "10"
   },
   {
    "args": [
     8
    ],
    "expected": "1000"
   },
   {
    "args": [
     255
    ],
    "expected": "11111111"
   },
   {
    "args": [
     256
    ],
    "expected": "100000000"
   },
   {
    "args": [
     1023
    ],
    "expected": "1111111111"
   },
   {
    "args": [
     123456789
    ],
    "expected": "111010110111100110100010101"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "nth-fibonacci",
  "title": "Nth Fibonacci number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "fibonacci",
  "statement": "The Fibonacci numbers start 0, 1, and each next one is the sum of the two before: 0, 1, 1, 2, 3, 5, 8… Return the nth one, counting from fibonacci(0) = 0. n can be up to 70.",
  "hint": "A loop with two variables is fast. Plain recursion is far too slow for n = 70.",
  "starter": "def fibonacci(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     6
    ],
    "expected": 8,
    "explain": "0, 1, 1, 2, 3, 5, 8"
   },
   {
    "args": [
     1
    ],
    "expected": 1,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     2
    ],
    "expected": 1
   },
   {
    "args": [
     10
    ],
    "expected": 55
   },
   {
    "args": [
     20
    ],
    "expected": 6765
   },
   {
    "args": [
     50
    ],
    "expected": 12586269025
   },
   {
    "args": [
     70
    ],
    "expected": 190392490709135
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "factorial-trailing-zeros",
  "title": "Zeros at the end of n!",
  "topic": "Math",
  "difficulty": "Medium",
  "fn": "trailing_zeros",
  "statement": "Return how many zeros are at the end of n! (n factorial). n can be as large as 10⁹, so do not compute n! itself.",
  "hint": "Each zero comes from a 5 times a 2, and there are always more 2s. Count the 5s: n//5 + n//25 + …",
  "starter": "def trailing_zeros(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     5
    ],
    "expected": 1,
    "explain": "5! = 120, one zero"
   },
   {
    "args": [
     10
    ],
    "expected": 2,
    "explain": "10! = 3628800"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     4
    ],
    "expected": 0
   },
   {
    "args": [
     25
    ],
    "expected": 6
   },
   {
    "args": [
     100
    ],
    "expected": 24
   },
   {
    "args": [
     1000
    ],
    "expected": 249
   },
   {
    "args": [
     1000000000
    ],
    "expected": 249999998
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "palindrome-string",
  "title": "Palindrome string",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "is_palindrome",
  "statement": "Return True if s reads the same forwards and backwards when you ignore case and anything that is not a letter or digit.",
  "hint": "",
  "starter": "def is_palindrome(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "Madam"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "A man, a plan, a canal: Panama"
    ],
    "expected": true,
    "explain": "only the letters count"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": true
   },
   {
    "args": [
     "a"
    ],
    "expected": true
   },
   {
    "args": [
     "ab"
    ],
    "expected": false
   },
   {
    "args": [
     "No lemon, no melon"
    ],
    "expected": true
   },
   {
    "args": [
     "race a car"
    ],
    "expected": false
   },
   {
    "args": [
     "12321"
    ],
    "expected": true
   },
   {
    "args": [
     "12 3 21!"
    ],
    "expected": true
   },
   {
    "args": [
     "0P"
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "count-vowels",
  "title": "Count vowels",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "count_vowels",
  "statement": "Return how many vowels (a, e, i, o, u, in either case) are in s.",
  "hint": "",
  "starter": "def count_vowels(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "hello world"
    ],
    "expected": 3,
    "explain": "e, o, o"
   },
   {
    "args": [
     "PYTHON"
    ],
    "expected": 1,
    "explain": "only O"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": 0
   },
   {
    "args": [
     "bcdfg"
    ],
    "expected": 0
   },
   {
    "args": [
     "AEIOUaeiou"
    ],
    "expected": 10
   },
   {
    "args": [
     "Programming is fun!"
    ],
    "expected": 5
   },
   {
    "args": [
     "rhythm"
    ],
    "expected": 0
   },
   {
    "args": [
     "Queue"
    ],
    "expected": 4
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "anagram-check",
  "title": "Anagram check",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "are_anagrams",
  "statement": "Two words are anagrams if they use exactly the same letters the same number of times. Ignore spaces and case. Return True or False.",
  "hint": "",
  "starter": "def are_anagrams(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "listen",
     "silent"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "hello",
     "world"
    ],
    "expected": false,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     "",
     ""
    ],
    "expected": true
   },
   {
    "args": [
     "a",
     "a"
    ],
    "expected": true
   },
   {
    "args": [
     "a",
     "b"
    ],
    "expected": false
   },
   {
    "args": [
     "Dormitory",
     "dirty room"
    ],
    "expected": true
   },
   {
    "args": [
     "aab",
     "abb"
    ],
    "expected": false
   },
   {
    "args": [
     "rat",
     "tar "
    ],
    "expected": true
   },
   {
    "args": [
     "abc",
     "abcd"
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "first-non-repeating",
  "title": "First non-repeating character",
  "topic": "Strings",
  "difficulty": "Medium",
  "fn": "first_unique",
  "statement": "Return the first character in s that appears exactly once. If every character repeats, return an empty string \"\".",
  "hint": "",
  "starter": "def first_unique(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "swiss"
    ],
    "expected": "w",
    "explain": "w appears once and comes before the other once-only letters"
   },
   {
    "args": [
     "aabb"
    ],
    "expected": "",
    "explain": "everything repeats"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "a"
    ],
    "expected": "a"
   },
   {
    "args": [
     "leetcode"
    ],
    "expected": "l"
   },
   {
    "args": [
     "loveleetcode"
    ],
    "expected": "v"
   },
   {
    "args": [
     "aabbccd"
    ],
    "expected": "d"
   },
   {
    "args": [
     "xxyz"
    ],
    "expected": "y"
   },
   {
    "args": [
     "Aa"
    ],
    "expected": "A"
   },
   {
    "make": "[\"ab\" * 50000 + \"c\"]",
    "expected": "c"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "reverse-words",
  "title": "Reverse the words",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "reverse_words",
  "statement": "Return the words of s in reverse order, joined by single spaces. Extra spaces anywhere in s should not appear in the answer.",
  "hint": "",
  "starter": "def reverse_words(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "I love Python"
    ],
    "expected": "Python love I",
    "explain": ""
   },
   {
    "args": [
     "  hello   world  "
    ],
    "expected": "world hello",
    "explain": "extra spaces are dropped"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "one"
    ],
    "expected": "one"
   },
   {
    "args": [
     "a b c d"
    ],
    "expected": "d c b a"
   },
   {
    "args": [
     "  many   spaces here "
    ],
    "expected": "here spaces many"
   },
   {
    "args": [
     "TCS NQT 2026"
    ],
    "expected": "2026 NQT TCS"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "string-compression",
  "title": "Compress a string",
  "topic": "Strings",
  "difficulty": "Medium",
  "fn": "compress",
  "statement": "Replace each run of the same character with the character followed by how many times it repeats: \"aaabcc\" becomes \"a3b1c2\". Return \"\" for an empty string.",
  "hint": "",
  "starter": "def compress(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "aaabcc"
    ],
    "expected": "a3b1c2",
    "explain": ""
   },
   {
    "args": [
     "abc"
    ],
    "expected": "a1b1c1",
    "explain": "each letter appears once in a row"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "a"
    ],
    "expected": "a1"
   },
   {
    "args": [
     "aaaaaaaaaaaa"
    ],
    "expected": "a12"
   },
   {
    "args": [
     "aabbaa"
    ],
    "expected": "a2b2a2"
   },
   {
    "args": [
     "xyzzzz"
    ],
    "expected": "x1y1z4"
   },
   {
    "args": [
     "112223"
    ],
    "expected": "122331"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "longest-unique-substring",
  "title": "Longest substring without repeats",
  "topic": "Strings",
  "difficulty": "Medium",
  "fn": "longest_unique",
  "statement": "Return the length of the longest stretch of s (characters next to each other) in which no character appears twice.",
  "hint": "Sliding window: move the left edge past the last time you saw the current character.",
  "starter": "def longest_unique(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "abcabcbb"
    ],
    "expected": 3,
    "explain": "\"abc\""
   },
   {
    "args": [
     "bbbbb"
    ],
    "expected": 1,
    "explain": "\"b\""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": 0
   },
   {
    "args": [
     "a"
    ],
    "expected": 1
   },
   {
    "args": [
     "pwwkew"
    ],
    "expected": 3
   },
   {
    "args": [
     "dvdf"
    ],
    "expected": 3
   },
   {
    "args": [
     "abba"
    ],
    "expected": 2
   },
   {
    "args": [
     "abcdefghij"
    ],
    "expected": 10
   },
   {
    "args": [
     " "
    ],
    "expected": 1
   },
   {
    "make": "[\"abcdefghijklmnopqrstuvwxyz\" * 4000]",
    "expected": 26
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "valid-parentheses",
  "title": "Balanced brackets",
  "topic": "Strings",
  "difficulty": "Medium",
  "fn": "is_balanced",
  "statement": "s contains only the characters ( ) [ ] { }. Return True if every bracket is closed by the same kind of bracket, in the right order.",
  "hint": "Use a list as a stack: push opening brackets, pop when you see a closing one.",
  "starter": "def is_balanced(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "([]{})"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "(]"
    ],
    "expected": false,
    "explain": "a ( cannot be closed by ]"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": true
   },
   {
    "args": [
     "("
    ],
    "expected": false
   },
   {
    "args": [
     ")"
    ],
    "expected": false
   },
   {
    "args": [
     "()[]{}"
    ],
    "expected": true
   },
   {
    "args": [
     "([)]"
    ],
    "expected": false
   },
   {
    "args": [
     "{[]}"
    ],
    "expected": true
   },
   {
    "args": [
     "((("
    ],
    "expected": false
   },
   {
    "args": [
     "(())))"
    ],
    "expected": false
   },
   {
    "make": "[\"(\" * 50000 + \")\" * 50000]",
    "expected": true
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "toggle-case",
  "title": "Toggle case",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "toggle_case",
  "statement": "Return s with every uppercase letter made lowercase and every lowercase letter made uppercase. Other characters stay the same.",
  "hint": "",
  "starter": "def toggle_case(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "Hello World"
    ],
    "expected": "hELLO wORLD",
    "explain": ""
   },
   {
    "args": [
     "pyDE 2026"
    ],
    "expected": "PYde 2026",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "abc"
    ],
    "expected": "ABC"
   },
   {
    "args": [
     "ABC"
    ],
    "expected": "abc"
   },
   {
    "args": [
     "123 !?"
    ],
    "expected": "123 !?"
   },
   {
    "args": [
     "mIxEd CaSe"
    ],
    "expected": "MiXeD cAsE"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "longest-common-prefix",
  "title": "Longest common prefix",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "common_prefix",
  "statement": "Return the longest start that all the words in the list share. Return \"\" if they share nothing or the list is empty.",
  "hint": "",
  "starter": "def common_prefix(words):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      "flower",
      "flow",
      "flight"
     ]
    ],
    "expected": "fl",
    "explain": "\"fl\""
   },
   {
    "args": [
     [
      "dog",
      "car"
     ]
    ],
    "expected": "",
    "explain": "nothing in common"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": ""
   },
   {
    "args": [
     [
      "alone"
     ]
    ],
    "expected": "alone"
   },
   {
    "args": [
     [
      "",
      "abc"
     ]
    ],
    "expected": ""
   },
   {
    "args": [
     [
      "interview",
      "internet",
      "interval"
     ]
    ],
    "expected": "inter"
   },
   {
    "args": [
     [
      "same",
      "same"
     ]
    ],
    "expected": "same"
   },
   {
    "args": [
     [
      "ab",
      "a"
     ]
    ],
    "expected": "a"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "second-largest",
  "title": "Second largest number",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "second_largest",
  "statement": "Return the second largest distinct number in the list. If there is none (fewer than two different numbers), return -1.",
  "hint": "",
  "starter": "def second_largest(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      12,
      35,
      1,
      10,
      34,
      1
     ]
    ],
    "expected": 34,
    "explain": "35 is largest, 34 is next"
   },
   {
    "args": [
     [
      10,
      10,
      10
     ]
    ],
    "expected": -1,
    "explain": "only one distinct number"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": -1
   },
   {
    "args": [
     [
      5
     ]
    ],
    "expected": -1
   },
   {
    "args": [
     [
      1,
      2
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      2,
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      -5,
      -2,
      -9
     ]
    ],
    "expected": -5
   },
   {
    "args": [
     [
      7,
      7,
      6,
      6
     ]
    ],
    "expected": 6
   },
   {
    "args": [
     [
      3,
      3,
      3,
      3,
      4
     ]
    ],
    "expected": 3
   },
   {
    "make": "[list(range(200000))]",
    "expected": 199998
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "move-zeros",
  "title": "Move zeros to the end",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "move_zeros",
  "statement": "Return a list with all the zeros moved to the end, keeping the other numbers in their original order.",
  "hint": "",
  "starter": "def move_zeros(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      0,
      1,
      0,
      3,
      12
     ]
    ],
    "expected": [
     1,
     3,
     12,
     0,
     0
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     1,
     2,
     3
    ],
    "explain": "no zeros"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      0
     ]
    ],
    "expected": [
     0
    ]
   },
   {
    "args": [
     [
      0,
      0,
      1
     ]
    ],
    "expected": [
     1,
     0,
     0
    ]
   },
   {
    "args": [
     [
      4,
      0,
      5,
      0,
      0,
      6
     ]
    ],
    "expected": [
     4,
     5,
     6,
     0,
     0,
     0
    ]
   },
   {
    "args": [
     [
      -1,
      0,
      -2
     ]
    ],
    "expected": [
     -1,
     -2,
     0
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "two-sum",
  "title": "Two sum",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "two_sum",
  "statement": "Return the positions [i, j], with i < j, of the two numbers that add up to target. Each test has exactly one answer. Some hidden lists are long, so checking every pair may be too slow.",
  "hint": "Remember each number you have seen in a dict, and look up target - x.",
  "starter": "def two_sum(nums, target):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      2,
      7,
      11,
      15
     ],
     9
    ],
    "expected": [
     0,
     1
    ],
    "explain": "2 + 7 = 9, at positions 0 and 1"
   },
   {
    "args": [
     [
      3,
      2,
      4
     ],
     6
    ],
    "expected": [
     1,
     2
    ],
    "explain": "2 + 4"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      3,
      3
     ],
     6
    ],
    "expected": [
     0,
     1
    ]
   },
   {
    "args": [
     [
      1,
      5,
      9,
      14
     ],
     23
    ],
    "expected": [
     2,
     3
    ]
   },
   {
    "args": [
     [
      -3,
      4,
      3,
      90
     ],
     0
    ],
    "expected": [
     0,
     2
    ]
   },
   {
    "args": [
     [
      0,
      4,
      3,
      0
     ],
     0
    ],
    "expected": [
     0,
     3
    ]
   },
   {
    "make": "[list(range(1, 60001)), 119999]",
    "expected": [
     59998,
     59999
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "max-subarray-sum",
  "title": "Maximum subarray sum",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "max_subarray",
  "statement": "Return the largest sum of a non-empty stretch of numbers next to each other in the list (Kadane’s algorithm is the classic answer).",
  "hint": "Keep the best sum ending here: either start fresh at x, or add x to the sum so far.",
  "starter": "def max_subarray(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      -2,
      1,
      -3,
      4,
      -1,
      2,
      1,
      -5,
      4
     ]
    ],
    "expected": 6,
    "explain": "4 - 1 + 2 + 1 = 6"
   },
   {
    "args": [
     [
      5,
      4,
      -1,
      7,
      8
     ]
    ],
    "expected": 23,
    "explain": "the whole list"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      -1
     ]
    ],
    "expected": -1
   },
   {
    "args": [
     [
      -3,
      -1,
      -2
     ]
    ],
    "expected": -1
   },
   {
    "args": [
     [
      2,
      -1,
      2
     ]
    ],
    "expected": 3
   },
   {
    "args": [
     [
      0,
      0,
      0
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      8,
      -19,
      5,
      -4,
      20
     ]
    ],
    "expected": 21
   },
   {
    "make": "[[(i * 7919) % 201 - 100 for i in range(100000)]]",
    "expected": 591
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "missing-number",
  "title": "Missing number",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "missing_number",
  "statement": "The list has all the numbers from 1 to n except one, in any order. Return the missing number.",
  "hint": "The sum of 1..n is n * (n + 1) // 2.",
  "starter": "def missing_number(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      4,
      5
     ]
    ],
    "expected": 3,
    "explain": "n is 5, 3 is missing"
   },
   {
    "args": [
     [
      2
     ]
    ],
    "expected": 1,
    "explain": "n is 2, 1 is missing"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      3,
      1
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5,
      6,
      7,
      8,
      10
     ]
    ],
    "expected": 9
   },
   {
    "args": [
     [
      5,
      4,
      3,
      2
     ]
    ],
    "expected": 1
   },
   {
    "make": "[list(range(1, 50000)) + list(range(50001, 100002))]",
    "expected": 50000
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "rotate-array",
  "title": "Rotate a list",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "rotate_right",
  "statement": "Return the list rotated k steps to the right: the last k numbers move to the front. k can be larger than the length.",
  "hint": "",
  "starter": "def rotate_right(nums, k):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5
     ],
     2
    ],
    "expected": [
     4,
     5,
     1,
     2,
     3
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1,
      2,
      3
     ],
     3
    ],
    "expected": [
     1,
     2,
     3
    ],
    "explain": "a full turn changes nothing"
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     4
    ],
    "expected": []
   },
   {
    "args": [
     [
      1
     ],
     100
    ],
    "expected": [
     1
    ]
   },
   {
    "args": [
     [
      1,
      2
     ],
     1
    ],
    "expected": [
     2,
     1
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5,
      6,
      7
     ],
     10
    ],
    "expected": [
     5,
     6,
     7,
     1,
     2,
     3,
     4
    ]
   },
   {
    "args": [
     [
      9,
      8,
      7
     ],
     0
    ],
    "expected": [
     9,
     8,
     7
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "find-duplicates",
  "title": "Find duplicates",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "find_duplicates",
  "statement": "Return a sorted list of the numbers that appear more than once. Each such number appears in the answer only once.",
  "hint": "",
  "starter": "def find_duplicates(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      4,
      3,
      2,
      7,
      8,
      2,
      3,
      1
     ]
    ],
    "expected": [
     2,
     3
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [],
    "explain": "no duplicates"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1,
      1
     ]
    ],
    "expected": [
     1
    ]
   },
   {
    "args": [
     [
      5,
      5,
      5,
      5
     ]
    ],
    "expected": [
     5
    ]
   },
   {
    "args": [
     [
      -1,
      2,
      -1,
      2,
      3
     ]
    ],
    "expected": [
     -1,
     2
    ]
   },
   {
    "args": [
     [
      10,
      9,
      10,
      8,
      9,
      7
     ]
    ],
    "expected": [
     9,
     10
    ]
   },
   {
    "make": "[list(range(80000)) + list(range(0, 80000, 1000))]",
    "expected": [
     0,
     1000,
     2000,
     3000,
     4000,
     5000,
     6000,
     7000,
     8000,
     9000,
     10000,
     11000,
     12000,
     13000,
     14000,
     15000,
     16000,
     17000,
     18000,
     19000,
     20000,
     21000,
     22000,
     23000,
     24000,
     25000,
     26000,
     27000,
     28000,
     29000,
     30000,
     31000,
     32000,
     33000,
     34000,
     35000,
     36000,
     37000,
     38000,
     39000,
     40000,
     41000,
     42000,
     43000,
     44000,
     45000,
     46000,
     47000,
     48000,
     49000,
     50000,
     51000,
     52000,
     53000,
     54000,
     55000,
     56000,
     57000,
     58000,
     59000,
     60000,
     61000,
     62000,
     63000,
     64000,
     65000,
     66000,
     67000,
     68000,
     69000,
     70000,
     71000,
     72000,
     73000,
     74000,
     75000,
     76000,
     77000,
     78000,
     79000
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "array-leaders",
  "title": "Leaders in a list",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "leaders",
  "statement": "A leader is a number that is bigger than every number to its right. The last number is always a leader. Return the leaders in their original order.",
  "hint": "Walk from the right, keeping the biggest number seen so far.",
  "starter": "def leaders(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      16,
      17,
      4,
      3,
      5,
      2
     ]
    ],
    "expected": [
     17,
     5,
     2
    ],
    "explain": "17, 5 and 2 are bigger than everything after them"
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     3
    ],
    "explain": "only the last"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      7
     ]
    ],
    "expected": [
     7
    ]
   },
   {
    "args": [
     [
      5,
      4,
      3,
      2,
      1
     ]
    ],
    "expected": [
     5,
     4,
     3,
     2,
     1
    ]
   },
   {
    "args": [
     [
      2,
      2,
      2
     ]
    ],
    "expected": [
     2
    ]
   },
   {
    "args": [
     [
      10,
      4,
      10,
      3
     ]
    ],
    "expected": [
     10,
     3
    ]
   },
   {
    "make": "[list(range(100000))]",
    "expected": [
     99999
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "merge-sorted-lists",
  "title": "Merge two sorted lists",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "merge_sorted",
  "statement": "a and b are each sorted from small to large. Return one sorted list with all the numbers from both.",
  "hint": "",
  "starter": "def merge_sorted(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      3,
      5
     ],
     [
      2,
      4,
      6
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5,
     6
    ],
    "explain": ""
   },
   {
    "args": [
     [],
     [
      1
     ]
    ],
    "expected": [
     1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1,
      1
     ],
     [
      1
     ]
    ],
    "expected": [
     1,
     1,
     1
    ]
   },
   {
    "args": [
     [
      -5,
      0,
      9
     ],
     [
      -6,
      10
     ]
    ],
    "expected": [
     -6,
     -5,
     0,
     9,
     10
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3
     ],
     [
      4,
      5,
      6
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5,
     6
    ]
   },
   {
    "args": [
     [
      4,
      5,
      6
     ],
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5,
     6
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "binary-search",
  "title": "Binary search",
  "topic": "Searching & Sorting",
  "difficulty": "Easy",
  "fn": "binary_search",
  "statement": "nums is sorted from small to large with no repeats. Return the position of target in it, or -1 if it is not there.",
  "hint": "",
  "starter": "def binary_search(nums, target):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      3,
      5,
      7,
      9
     ],
     7
    ],
    "expected": 3,
    "explain": "position 3"
   },
   {
    "args": [
     [
      1,
      3,
      5
     ],
     4
    ],
    "expected": -1,
    "explain": "not there"
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     1
    ],
    "expected": -1
   },
   {
    "args": [
     [
      5
     ],
     5
    ],
    "expected": 0
   },
   {
    "args": [
     [
      5
     ],
     6
    ],
    "expected": -1
   },
   {
    "args": [
     [
      1,
      2
     ],
     1
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1,
      2
     ],
     2
    ],
    "expected": 1
   },
   {
    "args": [
     [
      -9,
      -4,
      0,
      3,
      8
     ],
     -9
    ],
    "expected": 0
   },
   {
    "make": "[list(range(0, 2000000, 2)), 1999998]",
    "expected": 999999
   },
   {
    "make": "[list(range(0, 2000000, 2)), 7]",
    "expected": -1
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "majority-element",
  "title": "Majority element",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "majority",
  "statement": "One number appears more than half the time in the list. Return it.",
  "hint": "Boyer–Moore voting: keep a candidate and a count.",
  "starter": "def majority(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      3,
      2,
      3
     ]
    ],
    "expected": 3,
    "explain": ""
   },
   {
    "args": [
     [
      2,
      2,
      1,
      1,
      1,
      2,
      2
     ]
    ],
    "expected": 2,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      5,
      5
     ]
    ],
    "expected": 5
   },
   {
    "args": [
     [
      6,
      5,
      5
     ]
    ],
    "expected": 5
   },
   {
    "args": [
     [
      -1,
      -1,
      2,
      -1
     ]
    ],
    "expected": -1
   },
   {
    "args": [
     [
      9,
      9,
      9,
      1,
      2,
      9,
      3
     ]
    ],
    "expected": 9
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "stock-profit",
  "title": "Best time to buy and sell",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "best_profit",
  "statement": "prices[i] is the price of a share on day i. Buy on one day and sell on a later day. Return the biggest profit possible, or 0 if you cannot make any.",
  "hint": "",
  "starter": "def best_profit(prices):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      7,
      1,
      5,
      3,
      6,
      4
     ]
    ],
    "expected": 5,
    "explain": "buy at 1, sell at 6"
   },
   {
    "args": [
     [
      7,
      6,
      4,
      3,
      1
     ]
    ],
    "expected": 0,
    "explain": "prices only fall"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      5
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1,
      2
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      2,
      4,
      1
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      3,
      3,
      3
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      2,
      1,
      2,
      1,
      0,
      1,
      2
     ]
    ],
    "expected": 2
   },
   {
    "make": "[[(i * 37) % 1000 for i in range(100000)]]",
    "expected": 999
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "equilibrium-index",
  "title": "Equilibrium index",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "equilibrium",
  "statement": "Return the first position i where the sum of the numbers before i equals the sum of the numbers after i. Return -1 if there is none.",
  "hint": "",
  "starter": "def equilibrium(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      -7,
      1,
      5,
      2,
      -4,
      3,
      0
     ]
    ],
    "expected": 3,
    "explain": "before position 3: -7+1+5 = -1; after: -4+3+0 = -1"
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": -1,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": -1
   },
   {
    "args": [
     [
      5
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      0,
      0
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1,
      2,
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      2,
      -2,
      4
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      1,
      -1,
      1
     ]
    ],
    "expected": 0
   },
   {
    "make": "[[1] * 50000 + [7] + [1] * 50000]",
    "expected": 50000
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "kth-largest",
  "title": "Kth largest number",
  "topic": "Searching & Sorting",
  "difficulty": "Medium",
  "fn": "kth_largest",
  "statement": "Return the kth largest number in the list (k = 1 is the largest). Repeated numbers count separately.",
  "hint": "",
  "starter": "def kth_largest(nums, k):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      3,
      2,
      1,
      5,
      6,
      4
     ],
     2
    ],
    "expected": 5,
    "explain": "6 then 5"
   },
   {
    "args": [
     [
      3,
      2,
      3,
      1,
      2,
      4,
      5,
      5,
      6
     ],
     4
    ],
    "expected": 4,
    "explain": "6, 5, 5, 4"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1
     ],
     1
    ],
    "expected": 1
   },
   {
    "args": [
     [
      2,
      1
     ],
     2
    ],
    "expected": 1
   },
   {
    "args": [
     [
      -1,
      -1
     ],
     1
    ],
    "expected": -1
   },
   {
    "args": [
     [
      7,
      10,
      4,
      3,
      20,
      15
     ],
     3
    ],
    "expected": 10
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "sort-without-sort",
  "title": "Sort a list yourself",
  "topic": "Searching & Sorting",
  "difficulty": "Easy",
  "fn": "my_sort",
  "statement": "Return the numbers sorted from small to large. Try writing bubble sort, selection sort or insertion sort yourself instead of calling sorted().",
  "hint": "",
  "starter": "def my_sort(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      5,
      2,
      9,
      1
     ]
    ],
    "expected": [
     1,
     2,
     5,
     9
    ],
    "explain": ""
   },
   {
    "args": [
     [
      3,
      -1,
      3
     ]
    ],
    "expected": [
     -1,
     3,
     3
    ],
    "explain": "repeats stay"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": [
     1
    ]
   },
   {
    "args": [
     [
      2,
      1
     ]
    ],
    "expected": [
     1,
     2
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      9,
      8,
      7,
      6,
      5,
      4,
      3,
      2,
      1
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5,
     6,
     7,
     8,
     9
    ]
   },
   {
    "args": [
     [
      0,
      -5,
      5,
      -5,
      0
     ]
    ],
    "expected": [
     -5,
     -5,
     0,
     0,
     5
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "spiral-matrix",
  "title": "Spiral order",
  "topic": "Matrices",
  "difficulty": "Medium",
  "fn": "spiral",
  "statement": "Return all the numbers of the grid in spiral order: along the top row, down the right side, back along the bottom, up the left side, and so on inwards.",
  "hint": "",
  "starter": "def spiral(matrix):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       2,
       3
      ],
      [
       4,
       5,
       6
      ],
      [
       7,
       8,
       9
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3,
     6,
     9,
     8,
     7,
     4,
     5
    ],
    "explain": ""
   },
   {
    "args": [
     [
      [
       1,
       2,
       3,
       4
      ],
      [
       5,
       6,
       7,
       8
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     8,
     7,
     6,
     5
    ],
    "explain": "two rows"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      [
       7
      ]
     ]
    ],
    "expected": [
     7
    ]
   },
   {
    "args": [
     [
      [
       1
      ],
      [
       2
      ],
      [
       3
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     1,
     2,
     4,
     3
    ]
   },
   {
    "args": [
     [
      [
       1,
       2,
       3,
       4
      ],
      [
       5,
       6,
       7,
       8
      ],
      [
       9,
       10,
       11,
       12
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     8,
     12,
     11,
     10,
     9,
     5,
     6,
     7
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "transpose-matrix",
  "title": "Transpose a matrix",
  "topic": "Matrices",
  "difficulty": "Easy",
  "fn": "transpose",
  "statement": "Return the transpose of the grid: row i becomes column i.",
  "hint": "",
  "starter": "def transpose(matrix):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       2,
       3
      ],
      [
       4,
       5,
       6
      ]
     ]
    ],
    "expected": [
     [
      1,
      4
     ],
     [
      2,
      5
     ],
     [
      3,
      6
     ]
    ],
    "explain": "2 rows become 3 rows"
   },
   {
    "args": [
     [
      [
       1
      ]
     ]
    ],
    "expected": [
     [
      1
     ]
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     [
      1,
      3
     ],
     [
      2,
      4
     ]
    ]
   },
   {
    "args": [
     [
      [
       1
      ],
      [
       2
      ],
      [
       3
      ]
     ]
    ],
    "expected": [
     [
      1,
      2,
      3
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       2,
       3
      ]
     ]
    ],
    "expected": [
     [
      1
     ],
     [
      2
     ],
     [
      3
     ]
    ]
   },
   {
    "args": [
     [
      [
       0,
       -1
      ],
      [
       -2,
       5
      ],
      [
       7,
       8
      ]
     ]
    ],
    "expected": [
     [
      0,
      -2,
      7
     ],
     [
      -1,
      5,
      8
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "coin-change",
  "title": "Fewest coins",
  "topic": "Dynamic Programming",
  "difficulty": "Hard",
  "fn": "min_coins",
  "statement": "Using coins of the given values (as many of each as you like), return the fewest coins that add up to amount. Return -1 if it cannot be done.",
  "hint": "dp[a] = the fewest coins for amount a. Build it up from 0.",
  "starter": "def min_coins(coins, amount):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      5
     ],
     11
    ],
    "expected": 3,
    "explain": "5 + 5 + 1"
   },
   {
    "args": [
     [
      2
     ],
     3
    ],
    "expected": -1,
    "explain": "odd amount with only 2s"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1
     ],
     0
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1
     ],
     2
    ],
    "expected": 2
   },
   {
    "args": [
     [
      2,
      5,
      10,
      1
     ],
     27
    ],
    "expected": 4
   },
   {
    "args": [
     [
      186,
      419,
      83,
      408
     ],
     6249
    ],
    "expected": 20
   },
   {
    "args": [
     [
      3,
      7
     ],
     5
    ],
    "expected": -1
   },
   {
    "args": [
     [
      1,
      3,
      4
     ],
     6
    ],
    "expected": 2
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "longest-increasing-subsequence",
  "title": "Longest increasing subsequence",
  "topic": "Dynamic Programming",
  "difficulty": "Hard",
  "fn": "lis_length",
  "statement": "Return the length of the longest strictly increasing subsequence. A subsequence keeps the order but may skip numbers.",
  "hint": "",
  "starter": "def lis_length(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      10,
      9,
      2,
      5,
      3,
      7,
      101,
      18
     ]
    ],
    "expected": 4,
    "explain": "2, 3, 7, 101"
   },
   {
    "args": [
     [
      7,
      7,
      7
     ]
    ],
    "expected": 1,
    "explain": "must strictly increase"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      0,
      1,
      0,
      3,
      2,
      3
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      5,
      4,
      3,
      2,
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5
     ]
    ],
    "expected": 5
   },
   {
    "args": [
     [
      3,
      10,
      2,
      1,
      20
     ]
    ],
    "expected": 3
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "climbing-stairs",
  "title": "Climbing stairs",
  "topic": "Dynamic Programming",
  "difficulty": "Easy",
  "fn": "climb_ways",
  "statement": "You climb a staircase of n steps, taking 1 or 2 steps at a time. Return how many different ways you can reach the top.",
  "hint": "Ways to reach step n = ways to reach n - 1 + ways to reach n - 2.",
  "starter": "def climb_ways(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     3
    ],
    "expected": 3,
    "explain": "1+1+1, 1+2, 2+1"
   },
   {
    "args": [
     1
    ],
    "expected": 1,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 1
   },
   {
    "args": [
     2
    ],
    "expected": 2
   },
   {
    "args": [
     5
    ],
    "expected": 8
   },
   {
    "args": [
     10
    ],
    "expected": 89
   },
   {
    "args": [
     45
    ],
    "expected": 1836311903
   },
   {
    "args": [
     70
    ],
    "expected": 308061521170129
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "trapping-rain-water",
  "title": "Trapping rain water",
  "topic": "Dynamic Programming",
  "difficulty": "Hard",
  "fn": "trapped_water",
  "statement": "The list gives the heights of bars of width 1. After rain, return how many units of water stay trapped between the bars.",
  "hint": "Water above a bar = min(tallest bar on its left, tallest on its right) − its height.",
  "starter": "def trapped_water(height):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      0,
      1,
      0,
      2,
      1,
      0,
      1,
      3,
      2,
      1,
      2,
      1
     ]
    ],
    "expected": 6,
    "explain": ""
   },
   {
    "args": [
     [
      4,
      2,
      0,
      3,
      2,
      5
     ]
    ],
    "expected": 9,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      3
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      3,
      0,
      3
     ]
    ],
    "expected": 3
   },
   {
    "args": [
     [
      5,
      4,
      1,
      2
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      2,
      0,
      2,
      0,
      2
     ]
    ],
    "expected": 4
   },
   {
    "make": "[[(i * 31) % 97 for i in range(100000)]]",
    "expected": 4799374
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "number-of-islands",
  "title": "Number of islands",
  "topic": "Graphs",
  "difficulty": "Hard",
  "fn": "count_islands",
  "statement": "The grid has 1 for land and 0 for water. Land cells touching up, down, left or right belong to the same island. Return how many islands there are.",
  "hint": "When you find land, flood-fill it (DFS or BFS) so you count it only once.",
  "starter": "def count_islands(grid):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       1,
       0
      ],
      [
       0,
       1,
       0
      ],
      [
       0,
       0,
       1
      ]
     ]
    ],
    "expected": 2,
    "explain": "one island of three cells and one single cell"
   },
   {
    "args": [
     [
      [
       0,
       0
      ],
      [
       0,
       0
      ]
     ]
    ],
    "expected": 0,
    "explain": "no land"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      [
       1
      ]
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      [
       1,
       0,
       1,
       0,
       1
      ]
     ]
    ],
    "expected": 3
   },
   {
    "args": [
     [
      [
       1,
       1,
       1
      ],
      [
       1,
       0,
       1
      ],
      [
       1,
       1,
       1
      ]
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      [
       1,
       0
      ],
      [
       0,
       1
      ]
     ]
    ],
    "expected": 2
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "all-subsets",
  "title": "All subsets",
  "topic": "Recursion",
  "difficulty": "Medium",
  "fn": "subsets",
  "statement": "s is a string of different letters. Return every subset as a string with its letters in alphabetical order, and the whole list sorted. Include \"\" for the empty subset.",
  "hint": "For each letter, either take it or leave it — two recursive calls.",
  "starter": "def subsets(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "ab"
    ],
    "expected": [
     "",
     "a",
     "ab",
     "b"
    ],
    "explain": "\"\", \"a\", \"ab\", \"b\""
   },
   {
    "args": [
     "c"
    ],
    "expected": [
     "",
     "c"
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": [
     ""
    ]
   },
   {
    "args": [
     "abc"
    ],
    "expected": [
     "",
     "a",
     "ab",
     "abc",
     "ac",
     "b",
     "bc",
     "c"
    ]
   },
   {
    "args": [
     "dcb"
    ],
    "expected": [
     "",
     "b",
     "bc",
     "bcd",
     "bd",
     "c",
     "cd",
     "d"
    ]
   },
   {
    "args": [
     "abcd"
    ],
    "expected": [
     "",
     "a",
     "ab",
     "abc",
     "abcd",
     "abd",
     "ac",
     "acd",
     "ad",
     "b",
     "bc",
     "bcd",
     "bd",
     "c",
     "cd",
     "d"
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "string-permutations",
  "title": "All permutations",
  "topic": "Recursion",
  "difficulty": "Medium",
  "fn": "permutations",
  "statement": "Return every different arrangement of the letters of s, sorted alphabetically, without repeats.",
  "hint": "",
  "starter": "def permutations(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "abc"
    ],
    "expected": [
     "abc",
     "acb",
     "bac",
     "bca",
     "cab",
     "cba"
    ],
    "explain": "6 arrangements"
   },
   {
    "args": [
     "aab"
    ],
    "expected": [
     "aab",
     "aba",
     "baa"
    ],
    "explain": "repeats are counted once"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": [
     ""
    ]
   },
   {
    "args": [
     "a"
    ],
    "expected": [
     "a"
    ]
   },
   {
    "args": [
     "ab"
    ],
    "expected": [
     "ab",
     "ba"
    ]
   },
   {
    "args": [
     "abcd"
    ],
    "expected": [
     "abcd",
     "abdc",
     "acbd",
     "acdb",
     "adbc",
     "adcb",
     "bacd",
     "badc",
     "bcad",
     "bcda",
     "bdac",
     "bdca",
     "cabd",
     "cadb",
     "cbad",
     "cbda",
     "cdab",
     "cdba",
     "dabc",
     "dacb",
     "dbac",
     "dbca",
     "dcab",
     "dcba"
    ]
   },
   {
    "args": [
     "aaa"
    ],
    "expected": [
     "aaa"
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "tower-of-hanoi",
  "title": "Tower of Hanoi moves",
  "topic": "Recursion",
  "difficulty": "Easy",
  "fn": "hanoi_moves",
  "statement": "Return the smallest number of moves needed to move n discs in the Tower of Hanoi puzzle.",
  "hint": "Moving n discs = move n-1 aside, move the biggest, move n-1 back on top.",
  "starter": "def hanoi_moves(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     3
    ],
    "expected": 7,
    "explain": ""
   },
   {
    "args": [
     1
    ],
    "expected": 1,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     2
    ],
    "expected": 3
   },
   {
    "args": [
     10
    ],
    "expected": 1023
   },
   {
    "args": [
     20
    ],
    "expected": 1048575
   },
   {
    "args": [
     50
    ],
    "expected": 1125899906842623
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "leap-year",
  "title": "Leap year",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_leap",
  "statement": "Return True if year is a leap year, else False. A year that divides by 4 is a leap year, except a year that divides by 100, which is a leap year only if it also divides by 400.",
  "hint": "Check the 400 rule first, then 100, then 4.",
  "starter": "def is_leap(year):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     2024
    ],
    "expected": true,
    "explain": "divides by 4"
   },
   {
    "args": [
     1900
    ],
    "expected": false,
    "explain": "divides by 100 but not by 400"
   }
  ],
  "hidden": [
   {
    "args": [
     2000
    ],
    "expected": true
   },
   {
    "args": [
     2023
    ],
    "expected": false
   },
   {
    "args": [
     2100
    ],
    "expected": false
   },
   {
    "args": [
     2400
    ],
    "expected": true
   },
   {
    "args": [
     1
    ],
    "expected": false
   },
   {
    "args": [
     4
    ],
    "expected": true
   },
   {
    "args": [
     1600
    ],
    "expected": true
   },
   {
    "args": [
     1700
    ],
    "expected": false
   },
   {
    "args": [
     1996
    ],
    "expected": true
   },
   {
    "args": [
     2019
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "perfect-number",
  "title": "Perfect number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_perfect",
  "statement": "A perfect number equals the sum of its divisors other than itself: 6 = 1 + 2 + 3. Return True if n (n ≥ 1) is perfect, else False. Some hidden numbers are in the crores, so checking every number up to n is too slow.",
  "hint": "Divisors come in pairs, i and n // i, so loop only up to the square root of n.",
  "starter": "def is_perfect(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     6
    ],
    "expected": true,
    "explain": "1 + 2 + 3 = 6"
   },
   {
    "args": [
     12
    ],
    "expected": false,
    "explain": "1 + 2 + 3 + 4 + 6 = 16"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": false
   },
   {
    "args": [
     2
    ],
    "expected": false
   },
   {
    "args": [
     28
    ],
    "expected": true
   },
   {
    "args": [
     496
    ],
    "expected": true
   },
   {
    "args": [
     8128
    ],
    "expected": true
   },
   {
    "args": [
     100
    ],
    "expected": false
   },
   {
    "args": [
     33550336
    ],
    "expected": true
   },
   {
    "args": [
     33550337
    ],
    "expected": false
   },
   {
    "args": [
     999999937
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "strong-number",
  "title": "Strong number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_strong",
  "statement": "A strong number equals the sum of the factorials of its digits: 145 = 1! + 4! + 5!. Return True or False for a whole number n ≥ 1. Remember that 0! is 1.",
  "hint": "Work out 0! to 9! once, then add one factorial per digit.",
  "starter": "def is_strong(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     145
    ],
    "expected": true,
    "explain": "1 + 24 + 120 = 145"
   },
   {
    "args": [
     123
    ],
    "expected": false,
    "explain": "1 + 2 + 6 = 9"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": true
   },
   {
    "args": [
     2
    ],
    "expected": true
   },
   {
    "args": [
     3
    ],
    "expected": false
   },
   {
    "args": [
     40585
    ],
    "expected": true
   },
   {
    "args": [
     40584
    ],
    "expected": false
   },
   {
    "args": [
     10
    ],
    "expected": false
   },
   {
    "args": [
     999999
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "harshad-number",
  "title": "Harshad number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_harshad",
  "statement": "A Harshad (or Niven) number divides exactly by the sum of its digits. Return True or False for a whole number n ≥ 1.",
  "hint": "",
  "starter": "def is_harshad(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     18
    ],
    "expected": true,
    "explain": "1 + 8 = 9, and 18 divides by 9"
   },
   {
    "args": [
     19
    ],
    "expected": false,
    "explain": "1 + 9 = 10, and 19 does not divide by 10"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": true
   },
   {
    "args": [
     10
    ],
    "expected": true
   },
   {
    "args": [
     21
    ],
    "expected": true
   },
   {
    "args": [
     100
    ],
    "expected": true
   },
   {
    "args": [
     111
    ],
    "expected": true
   },
   {
    "args": [
     1729
    ],
    "expected": true
   },
   {
    "args": [
     1730
    ],
    "expected": false
   },
   {
    "args": [
     987654321
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "automorphic-number",
  "title": "Automorphic number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_automorphic",
  "statement": "A number is automorphic if its square ends in the number itself: 25 × 25 = 625. Return True or False for a whole number n ≥ 0.",
  "hint": "Compare n * n % 10 ** len(str(n)) with n.",
  "starter": "def is_automorphic(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     25
    ],
    "expected": true,
    "explain": "625 ends in 25"
   },
   {
    "args": [
     7
    ],
    "expected": false,
    "explain": "49 does not end in 7"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": true
   },
   {
    "args": [
     1
    ],
    "expected": true
   },
   {
    "args": [
     5
    ],
    "expected": true
   },
   {
    "args": [
     6
    ],
    "expected": true
   },
   {
    "args": [
     76
    ],
    "expected": true
   },
   {
    "args": [
     376
    ],
    "expected": true
   },
   {
    "args": [
     625
    ],
    "expected": true
   },
   {
    "args": [
     9376
    ],
    "expected": true
   },
   {
    "args": [
     10
    ],
    "expected": false
   },
   {
    "args": [
     100
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "palindrome-number",
  "title": "Palindrome number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_palindrome_number",
  "statement": "Return True if the whole number n reads the same backwards, else False. A negative number is never a palindrome, because of the minus sign.",
  "hint": "Build the reversed number with % 10 and // 10, then compare it with n.",
  "starter": "def is_palindrome_number(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     121
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     -121
    ],
    "expected": false,
    "explain": "backwards it reads 121-"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": true
   },
   {
    "args": [
     7
    ],
    "expected": true
   },
   {
    "args": [
     10
    ],
    "expected": false
   },
   {
    "args": [
     1221
    ],
    "expected": true
   },
   {
    "args": [
     12321
    ],
    "expected": true
   },
   {
    "args": [
     12345
    ],
    "expected": false
   },
   {
    "args": [
     1000021
    ],
    "expected": false
   },
   {
    "args": [
     -1
    ],
    "expected": false
   },
   {
    "args": [
     9009
    ],
    "expected": true
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "odd-even-place-sums",
  "title": "Odd and even place digit sums",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "position_sums",
  "statement": "Number the digits of n from the left, starting at 1. Return [sum of the digits in odd places, sum of the digits in even places]. n is a whole number ≥ 0.",
  "hint": "",
  "starter": "def position_sums(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     4567
    ],
    "expected": [
     10,
     12
    ],
    "explain": "odd places 4 + 6 = 10, even places 5 + 7 = 12"
   },
   {
    "args": [
     9
    ],
    "expected": [
     9,
     0
    ],
    "explain": "no even places, so 0"
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": [
     0,
     0
    ]
   },
   {
    "args": [
     10
    ],
    "expected": [
     1,
     0
    ]
   },
   {
    "args": [
     123456789
    ],
    "expected": [
     25,
     20
    ]
   },
   {
    "args": [
     1111111
    ],
    "expected": [
     4,
     3
    ]
   },
   {
    "args": [
     90909
    ],
    "expected": [
     27,
     0
    ]
   },
   {
    "args": [
     5000000005
    ],
    "expected": [
     5,
     5
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "difference-of-sums",
  "title": "Difference of sums",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "difference_of_sum",
  "statement": "Add up the numbers from 1 to n that do not divide by m, and separately the ones that do. Return the first sum minus the second. n and m are at least 1.",
  "hint": "A loop works. The fast way: 1 + 2 + … + n is n(n+1)/2, and the multiples of m are m × (1 + 2 + … + n // m).",
  "starter": "def difference_of_sum(n, m):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     10,
     3
    ],
    "expected": 19,
    "explain": "(1+2+4+5+7+8+10) − (3+6+9) = 37 − 18"
   },
   {
    "args": [
     4,
     1
    ],
    "expected": -10,
    "explain": "every number divides by 1, so 0 − 10"
   }
  ],
  "hidden": [
   {
    "args": [
     1,
     1
    ],
    "expected": -1
   },
   {
    "args": [
     1,
     2
    ],
    "expected": 1
   },
   {
    "args": [
     100,
     7
    ],
    "expected": 3580
   },
   {
    "args": [
     1000,
     1000
    ],
    "expected": 498500
   },
   {
    "args": [
     1000,
     1001
    ],
    "expected": 500500
   },
   {
    "args": [
     12345,
     13
    ],
    "expected": 64485535
   },
   {
    "make": "[3000000, 11]",
    "expected": 3681818318184
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "primes-in-range",
  "title": "Primes in a range",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "primes_between",
  "statement": "Return a list of every prime number from a to b, both included, smallest first. If there are none, return [].",
  "hint": "To test one number, try divisors only up to its square root.",
  "starter": "def primes_between(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     10,
     30
    ],
    "expected": [
     11,
     13,
     17,
     19,
     23,
     29
    ],
    "explain": ""
   },
   {
    "args": [
     1,
     10
    ],
    "expected": [
     2,
     3,
     5,
     7
    ],
    "explain": "1 is not prime"
   }
  ],
  "hidden": [
   {
    "args": [
     0,
     1
    ],
    "expected": []
   },
   {
    "args": [
     2,
     2
    ],
    "expected": [
     2
    ]
   },
   {
    "args": [
     14,
     16
    ],
    "expected": []
   },
   {
    "args": [
     90,
     110
    ],
    "expected": [
     97,
     101,
     103,
     107,
     109
    ]
   },
   {
    "args": [
     1,
     200
    ],
    "expected": [
     2,
     3,
     5,
     7,
     11,
     13,
     17,
     19,
     23,
     29,
     31,
     37,
     41,
     43,
     47,
     53,
     59,
     61,
     67,
     71,
     73,
     79,
     83,
     89,
     97,
     101,
     103,
     107,
     109,
     113,
     127,
     131,
     137,
     139,
     149,
     151,
     157,
     163,
     167,
     173,
     179,
     181,
     191,
     193,
     197,
     199
    ]
   },
   {
    "args": [
     7900,
     7920
    ],
    "expected": [
     7901,
     7907,
     7919
    ]
   },
   {
    "make": "[1000000, 1001000]",
    "expected": [
     1000003,
     1000033,
     1000037,
     1000039,
     1000081,
     1000099,
     1000117,
     1000121,
     1000133,
     1000151,
     1000159,
     1000171,
     1000183,
     1000187,
     1000193,
     1000199,
     1000211,
     1000213,
     1000231,
     1000249,
     1000253,
     1000273,
     1000289,
     1000291,
     1000303,
     1000313,
     1000333,
     1000357,
     1000367,
     1000381,
     1000393,
     1000397,
     1000403,
     1000409,
     1000423,
     1000427,
     1000429,
     1000453,
     1000457,
     1000507,
     1000537,
     1000541,
     1000547,
     1000577,
     1000579,
     1000589,
     1000609,
     1000619,
     1000621,
     1000639,
     1000651,
     1000667,
     1000669,
     1000679,
     1000691,
     1000697,
     1000721,
     1000723,
     1000763,
     1000777,
     1000793,
     1000829,
     1000847,
     1000849,
     1000859,
     1000861,
     1000889,
     1000907,
     1000919,
     1000921,
     1000931,
     1000969,
     1000973,
     1000981,
     1000999
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "binary-to-decimal",
  "title": "Binary to decimal",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "binary_to_decimal",
  "statement": "s is a string of 0s and 1s. Return the whole number it stands for in binary. Try it without int(s, 2).",
  "hint": "Go left to right: value = value * 2 + digit.",
  "starter": "def binary_to_decimal(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "1011"
    ],
    "expected": 11,
    "explain": "8 + 0 + 2 + 1 = 11"
   },
   {
    "args": [
     "0"
    ],
    "expected": 0,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     "1"
    ],
    "expected": 1
   },
   {
    "args": [
     "10"
    ],
    "expected": 2
   },
   {
    "args": [
     "11111111"
    ],
    "expected": 255
   },
   {
    "args": [
     "10000000000"
    ],
    "expected": 1024
   },
   {
    "args": [
     "000101"
    ],
    "expected": 5
   },
   {
    "args": [
     "1111111111111111111111111111111111111111"
    ],
    "expected": 1099511627775
   },
   {
    "args": [
     "1010101010101010101010"
    ],
    "expected": 2796202
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "number-to-words",
  "title": "Number to words",
  "topic": "Math",
  "difficulty": "Medium",
  "fn": "number_to_words",
  "statement": "Write n (0 ≤ n ≤ 999999) in English words, all lower case, separated by single spaces. Do not use \"and\" or hyphens: 342 is \"three hundred forty two\".",
  "hint": "Write a helper for 0–999, then use it twice: once for the thousands and once for the rest.",
  "starter": "def number_to_words(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     342
    ],
    "expected": "three hundred forty two",
    "explain": ""
   },
   {
    "args": [
     1005
    ],
    "expected": "one thousand five",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": "zero"
   },
   {
    "args": [
     7
    ],
    "expected": "seven"
   },
   {
    "args": [
     13
    ],
    "expected": "thirteen"
   },
   {
    "args": [
     20
    ],
    "expected": "twenty"
   },
   {
    "args": [
     99
    ],
    "expected": "ninety nine"
   },
   {
    "args": [
     100
    ],
    "expected": "one hundred"
   },
   {
    "args": [
     101
    ],
    "expected": "one hundred one"
   },
   {
    "args": [
     110
    ],
    "expected": "one hundred ten"
   },
   {
    "args": [
     1000
    ],
    "expected": "one thousand"
   },
   {
    "args": [
     10001
    ],
    "expected": "ten thousand one"
   },
   {
    "args": [
     19019
    ],
    "expected": "nineteen thousand nineteen"
   },
   {
    "args": [
     100000
    ],
    "expected": "one hundred thousand"
   },
   {
    "args": [
     999999
    ],
    "expected": "nine hundred ninety nine thousand nine hundred ninety nine"
   },
   {
    "args": [
     512340
    ],
    "expected": "five hundred twelve thousand three hundred forty"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "digital-root",
  "title": "Digital root",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "digital_root",
  "statement": "Keep adding up the digits of n until only one digit is left, and return it. n is a whole number ≥ 0.",
  "hint": "A while loop that runs while n has two or more digits.",
  "starter": "def digital_root(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     9875
    ],
    "expected": 2,
    "explain": "9+8+7+5 = 29, 2+9 = 11, 1+1 = 2"
   },
   {
    "args": [
     5
    ],
    "expected": 5,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": 0
   },
   {
    "args": [
     10
    ],
    "expected": 1
   },
   {
    "args": [
     38
    ],
    "expected": 2
   },
   {
    "args": [
     99
    ],
    "expected": 9
   },
   {
    "args": [
     123456789
    ],
    "expected": 9
   },
   {
    "args": [
     999999999999
    ],
    "expected": 9
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "happy-number",
  "title": "Happy number",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "is_happy",
  "statement": "Replace n by the sum of the squares of its digits, again and again. If you reach 1, n is happy. If the numbers start repeating without reaching 1, it is not. Return True or False for n ≥ 1.",
  "hint": "Keep a set of the numbers you have seen, so you notice when one comes back.",
  "starter": "def is_happy(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     19
    ],
    "expected": true,
    "explain": "1+81 = 82, 64+4 = 68, 36+64 = 100, then 1"
   },
   {
    "args": [
     2
    ],
    "expected": false,
    "explain": "it goes round in a loop that never reaches 1"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": true
   },
   {
    "args": [
     7
    ],
    "expected": true
   },
   {
    "args": [
     4
    ],
    "expected": false
   },
   {
    "args": [
     20
    ],
    "expected": false
   },
   {
    "args": [
     100
    ],
    "expected": true
   },
   {
    "args": [
     1111111
    ],
    "expected": true
   },
   {
    "args": [
     986543210
    ],
    "expected": true
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "pascal-row",
  "title": "Pascal's triangle row",
  "topic": "Math",
  "difficulty": "Easy",
  "fn": "pascal_row",
  "statement": "Return row n of Pascal's triangle as a list. Row 0 is [1], row 1 is [1, 1] and row 2 is [1, 2, 1].",
  "hint": "Every number is the sum of the two numbers above it.",
  "starter": "def pascal_row(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     4
    ],
    "expected": [
     1,
     4,
     6,
     4,
     1
    ],
    "explain": ""
   },
   {
    "args": [
     0
    ],
    "expected": [
     1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": [
     1,
     1
    ]
   },
   {
    "args": [
     2
    ],
    "expected": [
     1,
     2,
     1
    ]
   },
   {
    "args": [
     5
    ],
    "expected": [
     1,
     5,
     10,
     10,
     5,
     1
    ]
   },
   {
    "args": [
     10
    ],
    "expected": [
     1,
     10,
     45,
     120,
     210,
     252,
     210,
     120,
     45,
     10,
     1
    ]
   },
   {
    "args": [
     20
    ],
    "expected": [
     1,
     20,
     190,
     1140,
     4845,
     15504,
     38760,
     77520,
     125970,
     167960,
     184756,
     167960,
     125970,
     77520,
     38760,
     15504,
     4845,
     1140,
     190,
     20,
     1
    ]
   },
   {
    "args": [
     30
    ],
    "expected": [
     1,
     30,
     435,
     4060,
     27405,
     142506,
     593775,
     2035800,
     5852925,
     14307150,
     30045015,
     54627300,
     86493225,
     119759850,
     145422675,
     155117520,
     145422675,
     119759850,
     86493225,
     54627300,
     30045015,
     14307150,
     5852925,
     2035800,
     593775,
     142506,
     27405,
     4060,
     435,
     30,
     1
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "remove-vowels",
  "title": "Remove vowels",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "remove_vowels",
  "statement": "Return s with every vowel (a, e, i, o, u, in small or capital letters) removed. Keep everything else.",
  "hint": "",
  "starter": "def remove_vowels(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "Placement Drive"
    ],
    "expected": "Plcmnt Drv",
    "explain": ""
   },
   {
    "args": [
     "AEIOU"
    ],
    "expected": "",
    "explain": "nothing is left"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "rhythm"
    ],
    "expected": "rhythm"
   },
   {
    "args": [
     "Hello, World!"
    ],
    "expected": "Hll, Wrld!"
   },
   {
    "args": [
     "Programming in Python 3"
    ],
    "expected": "Prgrmmng n Pythn 3"
   },
   {
    "args": [
     "aAbBeE"
    ],
    "expected": "bB"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "character-frequency",
  "title": "Character frequency",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "char_frequency",
  "statement": "Count each character of s. Return a list of [character, count] pairs in the order each character first appears. Skip spaces. Small and capital letters are different characters.",
  "hint": "A dict keeps the order in which keys were first added.",
  "starter": "def char_frequency(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "hello"
    ],
    "expected": [
     [
      "h",
      1
     ],
     [
      "e",
      1
     ],
     [
      "l",
      2
     ],
     [
      "o",
      1
     ]
    ],
    "explain": ""
   },
   {
    "args": [
     "a b a"
    ],
    "expected": [
     [
      "a",
      2
     ],
     [
      "b",
      1
     ]
    ],
    "explain": "spaces are skipped"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": []
   },
   {
    "args": [
     "   "
    ],
    "expected": []
   },
   {
    "args": [
     "Mississippi"
    ],
    "expected": [
     [
      "M",
      1
     ],
     [
      "i",
      4
     ],
     [
      "s",
      4
     ],
     [
      "p",
      2
     ]
    ]
   },
   {
    "args": [
     "aAaA"
    ],
    "expected": [
     [
      "a",
      2
     ],
     [
      "A",
      2
     ]
    ]
   },
   {
    "args": [
     "112233!!"
    ],
    "expected": [
     [
      "1",
      2
     ],
     [
      "2",
      2
     ],
     [
      "3",
      2
     ],
     [
      "!",
      2
     ]
    ]
   },
   {
    "args": [
     "the quick brown fox"
    ],
    "expected": [
     [
      "t",
      1
     ],
     [
      "h",
      1
     ],
     [
      "e",
      1
     ],
     [
      "q",
      1
     ],
     [
      "u",
      1
     ],
     [
      "i",
      1
     ],
     [
      "c",
      1
     ],
     [
      "k",
      1
     ],
     [
      "b",
      1
     ],
     [
      "r",
      1
     ],
     [
      "o",
      2
     ],
     [
      "w",
      1
     ],
     [
      "n",
      1
     ],
     [
      "f",
      1
     ],
     [
      "x",
      1
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "capitalize-words",
  "title": "Capitalise each word",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "capitalize_words",
  "statement": "Make the first character of every word a capital and the rest small. Words are separated by spaces; keep the spaces exactly as they are.",
  "hint": "str.title() gets words like it's wrong (it gives It'S). Split on ' ' and fix each word.",
  "starter": "def capitalize_words(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "hello world"
    ],
    "expected": "Hello World",
    "explain": ""
   },
   {
    "args": [
     "pYTHON is FUN"
    ],
    "expected": "Python Is Fun",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "a"
    ],
    "expected": "A"
   },
   {
    "args": [
     "  two  spaces "
    ],
    "expected": "  Two  Spaces "
   },
   {
    "args": [
     "it's a test"
    ],
    "expected": "It's A Test"
   },
   {
    "args": [
     "123abc def"
    ],
    "expected": "123abc Def"
   },
   {
    "args": [
     "ALL CAPS HERE"
    ],
    "expected": "All Caps Here"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "pangram",
  "title": "Pangram",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "is_pangram",
  "statement": "A pangram uses every letter of the English alphabet at least once. Return True or False. Ignore case and anything that is not a letter.",
  "hint": "Compare a set of the letters in s with a set of all 26 letters.",
  "starter": "def is_pangram(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "The quick brown fox jumps over the lazy dog"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "Hello world"
    ],
    "expected": false,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": false
   },
   {
    "args": [
     "abcdefghijklmnopqrstuvwxyz"
    ],
    "expected": true
   },
   {
    "args": [
     "ABCDEFGHIJKLMNOPQRSTUVWXY"
    ],
    "expected": false
   },
   {
    "args": [
     "Pack my box with five dozen liquor jugs."
    ],
    "expected": true
   },
   {
    "args": [
     "Sphinx of black quartz, judge my vow"
    ],
    "expected": true
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "reverse-each-word",
  "title": "Reverse each word",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "reverse_each_word",
  "statement": "Reverse the letters of every word but keep the words in their places. Words are separated by single spaces.",
  "hint": "",
  "starter": "def reverse_each_word(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "I love Python"
    ],
    "expected": "I evol nohtyP",
    "explain": ""
   },
   {
    "args": [
     "abc"
    ],
    "expected": "cba",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "a b c"
    ],
    "expected": "a b c"
   },
   {
    "args": [
     "racecar level"
    ],
    "expected": "racecar level"
   },
   {
    "args": [
     "Hello, World!"
    ],
    "expected": ",olleH !dlroW"
   },
   {
    "args": [
     "placement drive 2025"
    ],
    "expected": "tnemecalp evird 5202"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "string-rotation",
  "title": "String rotation",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "is_rotation",
  "statement": "Return True if b can be made by rotating a, which means moving some characters from the front of a to its end. \"abcde\" rotated by 2 is \"cdeab\".",
  "hint": "b is a rotation of a exactly when the lengths match and b is inside a + a.",
  "starter": "def is_rotation(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "abcde",
     "cdeab"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "abcde",
     "abced"
    ],
    "expected": false,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     "",
     ""
    ],
    "expected": true
   },
   {
    "args": [
     "a",
     "a"
    ],
    "expected": true
   },
   {
    "args": [
     "ab",
     "ba"
    ],
    "expected": true
   },
   {
    "args": [
     "abc",
     "abcd"
    ],
    "expected": false
   },
   {
    "args": [
     "aaab",
     "abaa"
    ],
    "expected": true
   },
   {
    "args": [
     "waterbottle",
     "erbottlewat"
    ],
    "expected": true
   },
   {
    "args": [
     "abc",
     "cab"
    ],
    "expected": true
   },
   {
    "args": [
     "abc",
     "acb"
    ],
    "expected": false
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "longest-word",
  "title": "Longest word",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "longest_word",
  "statement": "Return the longest word in the sentence s. Words are separated by one or more spaces. If two words are equally long, return the first. For a sentence with no words, return \"\".",
  "hint": "",
  "starter": "def longest_word(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "I love programming in Python"
    ],
    "expected": "programming",
    "explain": ""
   },
   {
    "args": [
     "cat dog"
    ],
    "expected": "cat",
    "explain": "both have 3 letters; cat comes first"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "one"
    ],
    "expected": "one"
   },
   {
    "args": [
     "a bb ccc dd e"
    ],
    "expected": "ccc"
   },
   {
    "args": [
     "  spaced   out  words "
    ],
    "expected": "spaced"
   },
   {
    "args": [
     "equal sizes here"
    ],
    "expected": "equal"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "sum-of-numbers-in-string",
  "title": "Sum of numbers in a string",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "sum_numbers",
  "statement": "Find every run of digits in s, read each run as a whole number, and return their sum. \"a12b3\" holds 12 and 3, so the answer is 15.",
  "hint": "Build up the current number one digit at a time, and add it to the total when a non-digit comes.",
  "starter": "def sum_numbers(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "a12b3"
    ],
    "expected": 15,
    "explain": "12 + 3"
   },
   {
    "args": [
     "no digits"
    ],
    "expected": 0,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": 0
   },
   {
    "args": [
     "100"
    ],
    "expected": 100
   },
   {
    "args": [
     "1a1a1"
    ],
    "expected": 3
   },
   {
    "args": [
     "abc123xyz45def6"
    ],
    "expected": 174
   },
   {
    "args": [
     "007 and 7"
    ],
    "expected": 14
   },
   {
    "args": [
     "9999999999 1"
    ],
    "expected": 10000000000
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "caesar-cipher",
  "title": "Caesar cipher",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "caesar",
  "statement": "Shift every letter of s forward by k places in the alphabet, wrapping round from z to a. Keep small letters small and capitals capital, and leave every other character as it is. k can be bigger than 26, or negative.",
  "hint": "chr((ord(c) - ord(\"a\") + k) % 26 + ord(\"a\")) shifts a small letter.",
  "starter": "def caesar(s, k):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "abc",
     1
    ],
    "expected": "bcd",
    "explain": ""
   },
   {
    "args": [
     "Xyz!",
     3
    ],
    "expected": "Abc!",
    "explain": "X→A, y→b, z→c"
   }
  ],
  "hidden": [
   {
    "args": [
     "",
     5
    ],
    "expected": ""
   },
   {
    "args": [
     "Hello, World",
     13
    ],
    "expected": "Uryyb, Jbeyq"
   },
   {
    "args": [
     "abc",
     26
    ],
    "expected": "abc"
   },
   {
    "args": [
     "abc",
     -1
    ],
    "expected": "zab"
   },
   {
    "args": [
     "Python 3",
     52
    ],
    "expected": "Python 3"
   },
   {
    "args": [
     "ZzAa",
     27
    ],
    "expected": "AaBb"
   },
   {
    "args": [
     "attack at dawn",
     100
    ],
    "expected": "wppwyg wp zwsj"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "remove-duplicate-characters",
  "title": "Remove repeated characters",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "remove_duplicate_chars",
  "statement": "Return s with every repeated character removed, keeping only the first time each character appears.",
  "hint": "",
  "starter": "def remove_duplicate_chars(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "programming"
    ],
    "expected": "progamin",
    "explain": ""
   },
   {
    "args": [
     "aabbcc"
    ],
    "expected": "abc",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": ""
   },
   {
    "args": [
     "abc"
    ],
    "expected": "abc"
   },
   {
    "args": [
     "aaaa"
    ],
    "expected": "a"
   },
   {
    "args": [
     "Hello World"
    ],
    "expected": "Helo Wrd"
   },
   {
    "args": [
     "112233"
    ],
    "expected": "123"
   },
   {
    "args": [
     "AaAa"
    ],
    "expected": "Aa"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "password-checker",
  "title": "Password checker",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "check_password",
  "statement": "A password is valid when it has at least 8 characters, at least one digit, one capital letter and one small letter, no spaces, and does not start with a digit. Return True or False.",
  "hint": "any(c.isdigit() for c in p) checks for a digit; do the same for the other rules.",
  "starter": "def check_password(p):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "Python2025"
    ],
    "expected": true,
    "explain": ""
   },
   {
    "args": [
     "python2025"
    ],
    "expected": false,
    "explain": "no capital letter"
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": false
   },
   {
    "args": [
     "Abcdefg1"
    ],
    "expected": true
   },
   {
    "args": [
     "Abcdef1"
    ],
    "expected": false
   },
   {
    "args": [
     "1Abcdefg"
    ],
    "expected": false
   },
   {
    "args": [
     "Abc defg1"
    ],
    "expected": false
   },
   {
    "args": [
     "ABCDEFG1"
    ],
    "expected": false
   },
   {
    "args": [
     "abcdefgH"
    ],
    "expected": false
   },
   {
    "args": [
     "aB3!aB3!aB3!"
    ],
    "expected": true
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "binary-operations",
  "title": "Binary operations",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "evaluate_bits",
  "statement": "s alternates bits and letters, like \"1C0A1\": it starts and ends with a bit. A means AND, B means OR and C means XOR. Work from left to right, with no order of operations, and return the final bit as 0 or 1.",
  "hint": "Keep a running value; read the string two characters at a time after the first.",
  "starter": "def evaluate_bits(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "1C0C1C1A0B1"
    ],
    "expected": 1,
    "explain": "1 xor 0 xor 1 xor 1 and 0 or 1 = 1"
   },
   {
    "args": [
     "0"
    ],
    "expected": 0,
    "explain": "a single bit is its own answer"
   }
  ],
  "hidden": [
   {
    "args": [
     "1"
    ],
    "expected": 1
   },
   {
    "args": [
     "1A0"
    ],
    "expected": 0
   },
   {
    "args": [
     "0B1"
    ],
    "expected": 1
   },
   {
    "args": [
     "1C1"
    ],
    "expected": 0
   },
   {
    "args": [
     "1A1A1A1"
    ],
    "expected": 1
   },
   {
    "args": [
     "0B0B0B0"
    ],
    "expected": 0
   },
   {
    "args": [
     "1C1C1C0A1B0"
    ],
    "expected": 1
   },
   {
    "args": [
     "1C1C1C1A1B0"
    ],
    "expected": 0
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "most-frequent-character",
  "title": "Most frequent character",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "most_frequent",
  "statement": "Return the character that appears most often in s, ignoring spaces. If several tie, return the one that appears first in s. s always has at least one character that is not a space.",
  "hint": "",
  "starter": "def most_frequent(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "programming"
    ],
    "expected": "r",
    "explain": "r, g and m appear twice; r comes first"
   },
   {
    "args": [
     "aabbbcc"
    ],
    "expected": "b",
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     "x"
    ],
    "expected": "x"
   },
   {
    "args": [
     "  y  "
    ],
    "expected": "y"
   },
   {
    "args": [
     "abcabc"
    ],
    "expected": "a"
   },
   {
    "args": [
     "Mississippi"
    ],
    "expected": "i"
   },
   {
    "args": [
     "aAbBa"
    ],
    "expected": "a"
   },
   {
    "args": [
     "1122333 33"
    ],
    "expected": "3"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "roman-to-integer",
  "title": "Roman to number",
  "topic": "Strings",
  "difficulty": "Easy",
  "fn": "roman_to_int",
  "statement": "Turn a Roman numeral made of I, V, X, L, C, D and M (1, 5, 10, 50, 100, 500, 1000) into a whole number. A smaller value written before a bigger one is taken away: IV is 4 and XC is 90.",
  "hint": "Subtract a value when the next one is bigger, otherwise add it.",
  "starter": "def roman_to_int(s):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "XIV"
    ],
    "expected": 14,
    "explain": "10 + 4"
   },
   {
    "args": [
     "MCMXCIV"
    ],
    "expected": 1994,
    "explain": "1000 + 900 + 90 + 4"
   }
  ],
  "hidden": [
   {
    "args": [
     "I"
    ],
    "expected": 1
   },
   {
    "args": [
     "III"
    ],
    "expected": 3
   },
   {
    "args": [
     "IX"
    ],
    "expected": 9
   },
   {
    "args": [
     "LVIII"
    ],
    "expected": 58
   },
   {
    "args": [
     "XL"
    ],
    "expected": 40
   },
   {
    "args": [
     "CDXLIV"
    ],
    "expected": 444
   },
   {
    "args": [
     "MMMCMXCIX"
    ],
    "expected": 3999
   },
   {
    "args": [
     "MMXXV"
    ],
    "expected": 2025
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "integer-to-roman",
  "title": "Number to Roman",
  "topic": "Strings",
  "difficulty": "Medium",
  "fn": "int_to_roman",
  "statement": "Write n (1 ≤ n ≤ 3999) as a Roman numeral in the usual shortest form: 4 is IV, 9 is IX, 40 is XL, 90 is XC, 400 is CD and 900 is CM.",
  "hint": "Go through the values from 1000 down, including 900, 400, 90, 40, 9 and 4, taking each as many times as it fits.",
  "starter": "def int_to_roman(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     58
    ],
    "expected": "LVIII",
    "explain": "L + V + III"
   },
   {
    "args": [
     1994
    ],
    "expected": "MCMXCIV",
    "explain": "M + CM + XC + IV"
   }
  ],
  "hidden": [
   {
    "args": [
     1
    ],
    "expected": "I"
   },
   {
    "args": [
     3
    ],
    "expected": "III"
   },
   {
    "args": [
     4
    ],
    "expected": "IV"
   },
   {
    "args": [
     9
    ],
    "expected": "IX"
   },
   {
    "args": [
     14
    ],
    "expected": "XIV"
   },
   {
    "args": [
     40
    ],
    "expected": "XL"
   },
   {
    "args": [
     444
    ],
    "expected": "CDXLIV"
   },
   {
    "args": [
     999
    ],
    "expected": "CMXCIX"
   },
   {
    "args": [
     2025
    ],
    "expected": "MMXXV"
   },
   {
    "args": [
     3999
    ],
    "expected": "MMMCMXCIX"
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "count-pairs-with-sum",
  "title": "Count pairs with a sum",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "count_pairs",
  "statement": "Return how many pairs of positions i < j have nums[i] + nums[j] == k. Some hidden lists are long, so checking every pair is too slow.",
  "hint": "Walk the list once with a dict of how many times you have seen each number; each x pairs with every earlier k − x.",
  "starter": "def count_pairs(nums, k):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      5,
      7,
      -1,
      5
     ],
     6
    ],
    "expected": 3,
    "explain": "(1, 5), (1, 5) and (7, -1)"
   },
   {
    "args": [
     [
      1,
      1,
      1,
      1
     ],
     2
    ],
    "expected": 6,
    "explain": "any two of the four 1s: 6 pairs"
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     5
    ],
    "expected": 0
   },
   {
    "args": [
     [
      3
     ],
     6
    ],
    "expected": 0
   },
   {
    "args": [
     [
      3,
      3
     ],
     6
    ],
    "expected": 1
   },
   {
    "args": [
     [
      0,
      0,
      0
     ],
     0
    ],
    "expected": 3
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5,
      6
     ],
     7
    ],
    "expected": 3
   },
   {
    "args": [
     [
      -2,
      2,
      -2,
      2
     ],
     0
    ],
    "expected": 4
   },
   {
    "make": "[[i % 1000 for i in range(200000)], 999]",
    "expected": 20000000
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "sort-by-frequency",
  "title": "Sort by frequency",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "sort_by_frequency",
  "statement": "Sort the list so that numbers that appear more often come first. Numbers that appear equally often go smallest first. Copies of a number stay together.",
  "hint": "Count first, then sort with key=lambda x: (-count[x], x).",
  "starter": "def sort_by_frequency(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      2,
      5,
      2,
      8,
      5,
      6,
      8,
      8
     ]
    ],
    "expected": [
     8,
     8,
     8,
     2,
     2,
     5,
     5,
     6
    ],
    "explain": "8 three times, then 2 and 5 twice, then 6"
   },
   {
    "args": [
     [
      4,
      4,
      1
     ]
    ],
    "expected": [
     4,
     4,
     1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": [
     1
    ]
   },
   {
    "args": [
     [
      3,
      1,
      2
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      5,
      5,
      5,
      -1,
      -1,
      0
     ]
    ],
    "expected": [
     5,
     5,
     5,
     -1,
     -1,
     0
    ]
   },
   {
    "args": [
     [
      9,
      9,
      7,
      7,
      8,
      8
     ]
    ],
    "expected": [
     7,
     7,
     8,
     8,
     9,
     9
    ]
   },
   {
    "args": [
     [
      1,
      2,
      2,
      3,
      3,
      3,
      4,
      4,
      4,
      4
     ]
    ],
    "expected": [
     4,
     4,
     4,
     4,
     3,
     3,
     3,
     2,
     2,
     1
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "running-sum",
  "title": "Running sum",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "running_sum",
  "statement": "Return a list where each place holds the sum of nums up to and including that place.",
  "hint": "",
  "starter": "def running_sum(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      3,
      4
     ]
    ],
    "expected": [
     1,
     3,
     6,
     10
    ],
    "explain": "1, 1+2, 1+2+3, 1+2+3+4"
   },
   {
    "args": [
     [
      5,
      -5,
      5
     ]
    ],
    "expected": [
     5,
     0,
     5
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      0
     ]
    ],
    "expected": [
     0
    ]
   },
   {
    "args": [
     [
      -1,
      -2,
      -3
     ]
    ],
    "expected": [
     -1,
     -3,
     -6
    ]
   },
   {
    "args": [
     [
      10,
      0,
      0,
      10
     ]
    ],
    "expected": [
     10,
     10,
     10,
     20
    ]
   },
   {
    "args": [
     [
      1,
      1,
      1,
      1,
      1,
      1,
      1,
      1
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5,
     6,
     7,
     8
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "greater-than-all-before",
  "title": "Greater than all before",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "count_records",
  "statement": "Count the numbers in the list that are bigger than every number before them. The first number always counts.",
  "hint": "Keep the biggest number so far as you walk the list.",
  "starter": "def count_records(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      7,
      4,
      8,
      2,
      9
     ]
    ],
    "expected": 3,
    "explain": "7, 8 and 9"
   },
   {
    "args": [
     [
      5,
      5,
      5
     ]
    ],
    "expected": 1,
    "explain": "only the first; equal is not bigger"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      4,
      3,
      2,
      1
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      -5,
      -3,
      -4,
      0,
      -1,
      2
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      3,
      1,
      3,
      1,
      4
     ]
    ],
    "expected": 2
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "common-elements",
  "title": "Common elements",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "common_elements",
  "statement": "Return the numbers that appear in both lists, each once, smallest first.",
  "hint": "Python sets have an intersection: set(a) & set(b).",
  "starter": "def common_elements(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      2,
      3,
      4
     ],
     [
      2,
      4,
      4,
      6
     ]
    ],
    "expected": [
     2,
     4
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1,
      2
     ],
     [
      3,
      4
     ]
    ],
    "expected": [],
    "explain": "nothing in common"
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     [
      1
     ]
    ],
    "expected": []
   },
   {
    "args": [
     [
      5,
      5,
      5
     ],
     [
      5
     ]
    ],
    "expected": [
     5
    ]
   },
   {
    "args": [
     [
      -1,
      0,
      1
     ],
     [
      1,
      0,
      -1
     ]
    ],
    "expected": [
     -1,
     0,
     1
    ]
   },
   {
    "args": [
     [
      10,
      20,
      30
     ],
     [
      30,
      20,
      10,
      0
     ]
    ],
    "expected": [
     10,
     20,
     30
    ]
   },
   {
    "args": [
     [
      1,
      3,
      5,
      7
     ],
     [
      2,
      4,
      6,
      8
     ]
    ],
    "expected": []
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "max-product-pair",
  "title": "Biggest product of two",
  "topic": "Arrays",
  "difficulty": "Easy",
  "fn": "max_product",
  "statement": "Return the biggest product you can make by multiplying two numbers from different places in the list. The list has at least two numbers, and they can be negative.",
  "hint": "Two big negatives multiply to a big positive, so compare the two smallest with the two largest.",
  "starter": "def max_product(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      10,
      2,
      6
     ]
    ],
    "expected": 60,
    "explain": "10 × 6"
   },
   {
    "args": [
     [
      -10,
      -3,
      5,
      6,
      -2
     ]
    ],
    "expected": 30,
    "explain": "-10 × -3 = 30"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      1,
      2
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      -1,
      -2
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      -5,
      4
     ]
    ],
    "expected": -20
   },
   {
    "args": [
     [
      0,
      0,
      0
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      -100,
      -99,
      1,
      2,
      3,
      98
     ]
    ],
    "expected": 9900
   },
   {
    "args": [
     [
      7,
      7,
      7
     ]
    ],
    "expected": 49
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "subarray-with-sum",
  "title": "Part of a list with a given sum",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "subarray_with_sum",
  "statement": "nums holds whole numbers ≥ 1, and target ≥ 1. Find a run of neighbouring numbers that adds up to target and return [start, end], its first and last positions, counting from 0. If there are several, return the one that starts first. If there is none, return [-1, -1].",
  "hint": "Sliding window: grow the right end, and shrink from the left while the sum is too big.",
  "starter": "def subarray_with_sum(nums, target):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      3,
      7,
      5
     ],
     12
    ],
    "expected": [
     1,
     3
    ],
    "explain": "2 + 3 + 7 = 12, positions 1 to 3"
   },
   {
    "args": [
     [
      1,
      2,
      3
     ],
     7
    ],
    "expected": [
     -1,
     -1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     1
    ],
    "expected": [
     -1,
     -1
    ]
   },
   {
    "args": [
     [
      5
     ],
     5
    ],
    "expected": [
     0,
     0
    ]
   },
   {
    "args": [
     [
      5
     ],
     6
    ],
    "expected": [
     -1,
     -1
    ]
   },
   {
    "args": [
     [
      1,
      1,
      1,
      1
     ],
     2
    ],
    "expected": [
     0,
     1
    ]
   },
   {
    "args": [
     [
      10,
      2,
      3,
      1,
      4
     ],
     4
    ],
    "expected": [
     2,
     3
    ]
   },
   {
    "args": [
     [
      2,
      4,
      6,
      8
     ],
     14
    ],
    "expected": [
     2,
     3
    ]
   },
   {
    "make": "[[1 + i % 3 for i in range(300000)] + [1000000], 1000000]",
    "expected": [
     300000,
     300000
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "smallest-missing-positive",
  "title": "Smallest missing positive",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "first_missing_positive",
  "statement": "Return the smallest whole number greater than 0 that is not in the list. Some hidden lists are long.",
  "hint": "Checking \"x in a_list\" walks the whole list each time. A set answers that at once.",
  "starter": "def first_missing_positive(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      3,
      4,
      -1,
      1
     ]
    ],
    "expected": 2,
    "explain": "1 is there, 2 is not"
   },
   {
    "args": [
     [
      7,
      8,
      9
     ]
    ],
    "expected": 1,
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 1
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": 2
   },
   {
    "args": [
     [
      2
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      0,
      -1,
      -2
     ]
    ],
    "expected": 1
   },
   {
    "args": [
     [
      1,
      1,
      2,
      2,
      4
     ]
    ],
    "expected": 3
   },
   {
    "make": "[list(range(200000, 0, -1))]",
    "expected": 200001
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "merge-intervals",
  "title": "Merge intervals",
  "topic": "Arrays",
  "difficulty": "Medium",
  "fn": "merge_intervals",
  "statement": "Each interval is [start, end] with start ≤ end. Merge every pair that overlaps or touches, and return the merged intervals sorted by start.",
  "hint": "Sort by start; then each interval either extends the last merged one or starts a new one.",
  "starter": "def merge_intervals(intervals):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       3
      ],
      [
       2,
       6
      ],
      [
       8,
       10
      ],
      [
       15,
       18
      ]
     ]
    ],
    "expected": [
     [
      1,
      6
     ],
     [
      8,
      10
     ],
     [
      15,
      18
     ]
    ],
    "explain": "[1, 3] and [2, 6] overlap"
   },
   {
    "args": [
     [
      [
       1,
       4
      ],
      [
       4,
       5
      ]
     ]
    ],
    "expected": [
     [
      1,
      5
     ]
    ],
    "explain": "they touch at 4"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      [
       5,
       7
      ]
     ]
    ],
    "expected": [
     [
      5,
      7
     ]
    ]
   },
   {
    "args": [
     [
      [
       6,
       8
      ],
      [
       1,
       9
      ],
      [
       2,
       4
      ],
      [
       4,
       7
      ]
     ]
    ],
    "expected": [
     [
      1,
      9
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     [
      1,
      2
     ],
     [
      3,
      4
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       10
      ],
      [
       2,
       3
      ],
      [
       4,
       5
      ]
     ]
    ],
    "expected": [
     [
      1,
      10
     ]
    ]
   },
   {
    "args": [
     [
      [
       0,
       0
      ],
      [
       0,
       0
      ]
     ]
    ],
    "expected": [
     [
      0,
      0
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "sort-0-1-2",
  "title": "Sort 0s, 1s and 2s",
  "topic": "Searching & Sorting",
  "difficulty": "Easy",
  "fn": "sort_012",
  "statement": "The list holds only 0s, 1s and 2s. Return it sorted. Try doing it in one pass without sort().",
  "hint": "Dutch national flag: three markers for the end of the 0s, the current place and the start of the 2s.",
  "starter": "def sort_012(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      2,
      0,
      2,
      1,
      1,
      0
     ]
    ],
    "expected": [
     0,
     0,
     1,
     1,
     2,
     2
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1
     ]
    ],
    "expected": [
     1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      2,
      2,
      2
     ]
    ],
    "expected": [
     2,
     2,
     2
    ]
   },
   {
    "args": [
     [
      0,
      1,
      2
     ]
    ],
    "expected": [
     0,
     1,
     2
    ]
   },
   {
    "args": [
     [
      2,
      1,
      0
     ]
    ],
    "expected": [
     0,
     1,
     2
    ]
   },
   {
    "args": [
     [
      1,
      0,
      1,
      0,
      2,
      0
     ]
    ],
    "expected": [
     0,
     0,
     0,
     1,
     1,
     2
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "first-and-last-position",
  "title": "First and last position",
  "topic": "Searching & Sorting",
  "difficulty": "Medium",
  "fn": "first_and_last",
  "statement": "nums is sorted from small to large. Return [first position, last position] of target, or [-1, -1] if it is not there.",
  "hint": "Two binary searches: when you find target, keep going left for the first one and right for the last.",
  "starter": "def first_and_last(nums, target):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      5,
      7,
      7,
      8,
      8,
      10
     ],
     8
    ],
    "expected": [
     3,
     4
    ],
    "explain": ""
   },
   {
    "args": [
     [
      5,
      7,
      7,
      8,
      8,
      10
     ],
     6
    ],
    "expected": [
     -1,
     -1
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     0
    ],
    "expected": [
     -1,
     -1
    ]
   },
   {
    "args": [
     [
      1
     ],
     1
    ],
    "expected": [
     0,
     0
    ]
   },
   {
    "args": [
     [
      2,
      2,
      2,
      2
     ],
     2
    ],
    "expected": [
     0,
     3
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3
     ],
     4
    ],
    "expected": [
     -1,
     -1
    ]
   },
   {
    "args": [
     [
      -3,
      -3,
      0,
      0,
      0,
      9
     ],
     0
    ],
    "expected": [
     2,
     4
    ]
   },
   {
    "make": "[[i // 3 for i in range(1500000)], 400000]",
    "expected": [
     1200000,
     1200002
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "diagonal-sums",
  "title": "Diagonal sums",
  "topic": "Matrices",
  "difficulty": "Easy",
  "fn": "diagonal_sums",
  "statement": "m is a square matrix given as a list of rows. Return [sum of the main diagonal (top left to bottom right), sum of the other diagonal (top right to bottom left)].",
  "hint": "",
  "starter": "def diagonal_sums(m):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       2,
       3
      ],
      [
       4,
       5,
       6
      ],
      [
       7,
       8,
       9
      ]
     ]
    ],
    "expected": [
     15,
     15
    ],
    "explain": "1 + 5 + 9 and 3 + 5 + 7"
   },
   {
    "args": [
     [
      [
       4
      ]
     ]
    ],
    "expected": [
     4,
     4
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": [
     0,
     0
    ]
   },
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     5,
     5
    ]
   },
   {
    "args": [
     [
      [
       0,
       0,
       0
      ],
      [
       0,
       0,
       0
      ],
      [
       0,
       0,
       0
      ]
     ]
    ],
    "expected": [
     0,
     0
    ]
   },
   {
    "args": [
     [
      [
       -1,
       2,
       3,
       4
      ],
      [
       5,
       -6,
       7,
       8
      ],
      [
       9,
       10,
       -11,
       12
      ],
      [
       13,
       14,
       15,
       -16
      ]
     ]
    ],
    "expected": [
     -34,
     34
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "rotate-matrix",
  "title": "Rotate a matrix",
  "topic": "Matrices",
  "difficulty": "Medium",
  "fn": "rotate_matrix",
  "statement": "Return the square matrix m turned 90 degrees clockwise.",
  "hint": "Reverse the order of the rows, then transpose.",
  "starter": "def rotate_matrix(m):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     [
      3,
      1
     ],
     [
      4,
      2
     ]
    ],
    "explain": "the first column read upwards, 3 then 1, becomes the top row"
   },
   {
    "args": [
     [
      [
       1,
       2,
       3
      ],
      [
       4,
       5,
       6
      ],
      [
       7,
       8,
       9
      ]
     ]
    ],
    "expected": [
     [
      7,
      4,
      1
     ],
     [
      8,
      5,
      2
     ],
     [
      9,
      6,
      3
     ]
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      [
       5
      ]
     ]
    ],
    "expected": [
     [
      5
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       2,
       3,
       4
      ],
      [
       5,
       6,
       7,
       8
      ],
      [
       9,
       10,
       11,
       12
      ],
      [
       13,
       14,
       15,
       16
      ]
     ]
    ],
    "expected": [
     [
      13,
      9,
      5,
      1
     ],
     [
      14,
      10,
      6,
      2
     ],
     [
      15,
      11,
      7,
      3
     ],
     [
      16,
      12,
      8,
      4
     ]
    ]
   },
   {
    "args": [
     [
      [
       0,
       1
      ],
      [
       1,
       0
      ]
     ]
    ],
    "expected": [
     [
      1,
      0
     ],
     [
      0,
      1
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "matrix-multiplication",
  "title": "Matrix multiplication",
  "topic": "Matrices",
  "difficulty": "Medium",
  "fn": "matrix_multiply",
  "statement": "Multiply matrix a (r rows × n columns) by matrix b (n rows × c columns) and return the r × c result. Every row has at least one number.",
  "hint": "result[i][j] is row i of a times column j of b, added up.",
  "starter": "def matrix_multiply(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       1,
       2
      ],
      [
       3,
       4
      ]
     ],
     [
      [
       5,
       6
      ],
      [
       7,
       8
      ]
     ]
    ],
    "expected": [
     [
      19,
      22
     ],
     [
      43,
      50
     ]
    ],
    "explain": "top left is 1×5 + 2×7 = 19"
   },
   {
    "args": [
     [
      [
       1,
       2,
       3
      ]
     ],
     [
      [
       1
      ],
      [
       1
      ],
      [
       1
      ]
     ]
    ],
    "expected": [
     [
      6
     ]
    ],
    "explain": "a 1 × 3 times a 3 × 1 gives a 1 × 1"
   }
  ],
  "hidden": [
   {
    "args": [
     [
      [
       2
      ]
     ],
     [
      [
       3
      ]
     ]
    ],
    "expected": [
     [
      6
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       0
      ],
      [
       0,
       1
      ]
     ],
     [
      [
       9,
       8
      ],
      [
       7,
       6
      ]
     ]
    ],
    "expected": [
     [
      9,
      8
     ],
     [
      7,
      6
     ]
    ]
   },
   {
    "args": [
     [
      [
       1
      ],
      [
       2
      ]
     ],
     [
      [
       3,
       4
      ]
     ]
    ],
    "expected": [
     [
      3,
      4
     ],
     [
      6,
      8
     ]
    ]
   },
   {
    "args": [
     [
      [
       1,
       2,
       3
      ],
      [
       4,
       5,
       6
      ]
     ],
     [
      [
       7,
       8
      ],
      [
       9,
       10
      ],
      [
       11,
       12
      ]
     ]
    ],
    "expected": [
     [
      58,
      64
     ],
     [
      139,
      154
     ]
    ]
   },
   {
    "args": [
     [
      [
       -1,
       2
      ],
      [
       3,
       -4
      ]
     ],
     [
      [
       0,
       1
      ],
      [
       1,
       0
      ]
     ]
    ],
    "expected": [
     [
      2,
      -1
     ],
     [
      -4,
      3
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "no-two-neighbours",
  "title": "No two neighbours",
  "topic": "Dynamic Programming",
  "difficulty": "Medium",
  "fn": "max_non_adjacent",
  "statement": "Pick numbers from the list so that no two picked numbers sit next to each other, and make their sum as big as possible. Return that sum. All numbers are 0 or more, and picking nothing gives 0. One hidden list is very long.",
  "hint": "For each number keep two totals: the best if you take it, and the best if you skip it.",
  "starter": "def max_non_adjacent(nums):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      5,
      1,
      1,
      5
     ]
    ],
    "expected": 10,
    "explain": "5 + 5"
   },
   {
    "args": [
     [
      2,
      7,
      9,
      3,
      1
     ]
    ],
    "expected": 12,
    "explain": "2 + 9 + 1"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": 0
   },
   {
    "args": [
     [
      4
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      4,
      9
     ]
    ],
    "expected": 9
   },
   {
    "args": [
     [
      0,
      0,
      0
     ]
    ],
    "expected": 0
   },
   {
    "args": [
     [
      1,
      2,
      3,
      1
     ]
    ],
    "expected": 4
   },
   {
    "args": [
     [
      10,
      1,
      1,
      10,
      1,
      1,
      10
     ]
    ],
    "expected": 30
   },
   {
    "make": "[[(i * 37) % 101 for i in range(200000)]]",
    "expected": 6007900
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "longest-common-subsequence",
  "title": "Longest common subsequence",
  "topic": "Dynamic Programming",
  "difficulty": "Hard",
  "fn": "lcs_length",
  "statement": "Return the length of the longest common subsequence of a and b: the longest string you can get from both by deleting some characters without changing the order of the rest.",
  "hint": "Table: if a[i] == b[j], it is 1 + the answer without both; otherwise the better of dropping one of them.",
  "starter": "def lcs_length(a, b):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "abcde",
     "ace"
    ],
    "expected": 3,
    "explain": "\"ace\""
   },
   {
    "args": [
     "abc",
     "def"
    ],
    "expected": 0,
    "explain": "nothing in common"
   }
  ],
  "hidden": [
   {
    "args": [
     "",
     "abc"
    ],
    "expected": 0
   },
   {
    "args": [
     "abc",
     "abc"
    ],
    "expected": 3
   },
   {
    "args": [
     "aaaa",
     "aa"
    ],
    "expected": 2
   },
   {
    "args": [
     "AGGTAB",
     "GXTXAYB"
    ],
    "expected": 4
   },
   {
    "args": [
     "abcbdab",
     "bdcaba"
    ],
    "expected": 4
   },
   {
    "make": "[\"ab\" * 300, \"ba\" * 300]",
    "expected": 599
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "generate-brackets",
  "title": "Generate balanced brackets",
  "topic": "Recursion",
  "difficulty": "Medium",
  "fn": "balanced_brackets",
  "statement": "Return every balanced string of n pairs of round brackets, sorted. \"(\" sorts before \")\".",
  "hint": "Add \"(\" while you still have some left; add \")\" only when it closes an open one.",
  "starter": "def balanced_brackets(n):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     2
    ],
    "expected": [
     "(())",
     "()()"
    ],
    "explain": "\"(())\" and \"()()\""
   },
   {
    "args": [
     1
    ],
    "expected": [
     "()"
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     0
    ],
    "expected": [
     ""
    ]
   },
   {
    "args": [
     3
    ],
    "expected": [
     "((()))",
     "(()())",
     "(())()",
     "()(())",
     "()()()"
    ]
   },
   {
    "args": [
     4
    ],
    "expected": [
     "(((())))",
     "((()()))",
     "((())())",
     "((()))()",
     "(()(()))",
     "(()()())",
     "(()())()",
     "(())(())",
     "(())()()",
     "()((()))",
     "()(()())",
     "()(())()",
     "()()(())",
     "()()()()"
    ]
   },
   {
    "args": [
     5
    ],
    "expected": [
     "((((()))))",
     "(((()())))",
     "(((())()))",
     "(((()))())",
     "(((())))()",
     "((()(())))",
     "((()()()))",
     "((()())())",
     "((()()))()",
     "((())(()))",
     "((())()())",
     "((())())()",
     "((()))(())",
     "((()))()()",
     "(()((())))",
     "(()(()()))",
     "(()(())())",
     "(()(()))()",
     "(()()(()))",
     "(()()()())",
     "(()()())()",
     "(()())(())",
     "(()())()()",
     "(())((()))",
     "(())(()())",
     "(())(())()",
     "(())()(())",
     "(())()()()",
     "()(((())))",
     "()((()()))",
     "()((())())",
     "()((()))()",
     "()(()(()))",
     "()(()()())",
     "()(()())()",
     "()(())(())",
     "()(())()()",
     "()()((()))",
     "()()(()())",
     "()()(())()",
     "()()()(())",
     "()()()()()"
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "remove-duplicates-keep-order",
  "title": "Remove duplicates, keep order",
  "topic": "Python basics",
  "difficulty": "Easy",
  "fn": "dedupe",
  "statement": "Return the list without repeats, keeping the first time each item appears, in the original order. Items are numbers or strings. Note that list(set(items)) loses the order.",
  "hint": "Use a set to remember what you have seen and a list for the answer.",
  "starter": "def dedupe(items):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      3,
      1,
      3,
      2,
      1
     ]
    ],
    "expected": [
     3,
     1,
     2
    ],
    "explain": ""
   },
   {
    "args": [
     [
      "b",
      "a",
      "b"
     ]
    ],
    "expected": [
     "b",
     "a"
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1,
      1,
      1
     ]
    ],
    "expected": [
     1
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      "x",
      "y",
      "x",
      "z",
      "y"
     ]
    ],
    "expected": [
     "x",
     "y",
     "z"
    ]
   },
   {
    "args": [
     [
      5,
      4,
      3,
      2,
      1,
      5,
      4
     ]
    ],
    "expected": [
     5,
     4,
     3,
     2,
     1
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "count-each-number",
  "title": "Count each number",
  "topic": "Python basics",
  "difficulty": "Easy",
  "fn": "count_items",
  "statement": "Count how many times each number appears. Return [number, count] pairs sorted by number.",
  "hint": "A dict (or collections.Counter) does the counting; sorted() on its keys gives the order.",
  "starter": "def count_items(items):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      4,
      1,
      4,
      2,
      4,
      1
     ]
    ],
    "expected": [
     [
      1,
      2
     ],
     [
      2,
      1
     ],
     [
      4,
      3
     ]
    ],
    "explain": ""
   },
   {
    "args": [
     []
    ],
    "expected": [],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [
      7
     ]
    ],
    "expected": [
     [
      7,
      1
     ]
    ]
   },
   {
    "args": [
     [
      0,
      0,
      0
     ]
    ],
    "expected": [
     [
      0,
      3
     ]
    ]
   },
   {
    "args": [
     [
      -1,
      1,
      -1,
      1
     ]
    ],
    "expected": [
     [
      -1,
      2
     ],
     [
      1,
      2
     ]
    ]
   },
   {
    "args": [
     [
      3,
      2,
      1
     ]
    ],
    "expected": [
     [
      1,
      1
     ],
     [
      2,
      1
     ],
     [
      3,
      1
     ]
    ]
   },
   {
    "args": [
     [
      10,
      20,
      10,
      30,
      20,
      10
     ]
    ],
    "expected": [
     [
      10,
      3
     ],
     [
      20,
      2
     ],
     [
      30,
      1
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "flatten-list",
  "title": "Flatten a nested list",
  "topic": "Python basics",
  "difficulty": "Medium",
  "fn": "flatten",
  "statement": "items is a list that may hold numbers and other lists, nested to any depth. Return one flat list of all the numbers in the same left-to-right order.",
  "hint": "isinstance(x, list) tells you when to call the function again on x.",
  "starter": "def flatten(items):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      [
       2,
       3
      ],
      [
       4,
       [
        5
       ]
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3,
     4,
     5
    ],
    "explain": ""
   },
   {
    "args": [
     [
      [
       []
      ]
     ]
    ],
    "expected": [],
    "explain": "only empty lists inside"
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      1,
      2,
      3
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      [
       1
      ],
      [
       2
      ],
      [
       3
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   },
   {
    "args": [
     [
      [
       [
        [
         [
          [
           7
          ]
         ]
        ]
       ]
      ]
     ]
    ],
    "expected": [
     7
    ]
   },
   {
    "args": [
     [
      1,
      [],
      [
       2,
       [],
       [
        3,
        []
       ]
      ]
     ]
    ],
    "expected": [
     1,
     2,
     3
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "split-into-chunks",
  "title": "Split into chunks",
  "topic": "Python basics",
  "difficulty": "Easy",
  "fn": "chunks",
  "statement": "Split the list into pieces of k items (k ≥ 1). The last piece holds whatever is left, so it may be shorter.",
  "hint": "Slices with a step in range(): items[i:i + k] for i in range(0, len(items), k).",
  "starter": "def chunks(items, k):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5
     ],
     2
    ],
    "expected": [
     [
      1,
      2
     ],
     [
      3,
      4
     ],
     [
      5
     ]
    ],
    "explain": ""
   },
   {
    "args": [
     [
      1,
      2,
      3
     ],
     5
    ],
    "expected": [
     [
      1,
      2,
      3
     ]
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [],
     3
    ],
    "expected": []
   },
   {
    "args": [
     [
      1
     ],
     1
    ],
    "expected": [
     [
      1
     ]
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4
     ],
     4
    ],
    "expected": [
     [
      1,
      2,
      3,
      4
     ]
    ]
   },
   {
    "args": [
     [
      1,
      2,
      3,
      4,
      5,
      6,
      7
     ],
     3
    ],
    "expected": [
     [
      1,
      2,
      3
     ],
     [
      4,
      5,
      6
     ],
     [
      7
     ]
    ]
   },
   {
    "args": [
     [
      "a",
      "b",
      "c",
      "d"
     ],
     1
    ],
    "expected": [
     [
      "a"
     ],
     [
      "b"
     ],
     [
      "c"
     ],
     [
      "d"
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "rank-students",
  "title": "Rank students by marks",
  "topic": "Python basics",
  "difficulty": "Easy",
  "fn": "rank_students",
  "statement": "records is a list of [name, marks] pairs. Return the names from the highest marks to the lowest. Students with equal marks go in alphabetical order.",
  "hint": "sorted() with key=lambda r: (-r[1], r[0]) sorts by marks going down, then by name.",
  "starter": "def rank_students(records):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      [
       "Asha",
       82
      ],
      [
       "Ravi",
       95
      ],
      [
       "Neha",
       82
      ]
     ]
    ],
    "expected": [
     "Ravi",
     "Asha",
     "Neha"
    ],
    "explain": "Ravi first; Asha and Neha tie, so A before N"
   },
   {
    "args": [
     []
    ],
    "expected": [],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     [
      [
       "Solo",
       50
      ]
     ]
    ],
    "expected": [
     "Solo"
    ]
   },
   {
    "args": [
     [
      [
       "b",
       1
      ],
      [
       "a",
       1
      ],
      [
       "c",
       1
      ]
     ]
    ],
    "expected": [
     "a",
     "b",
     "c"
    ]
   },
   {
    "args": [
     [
      [
       "Zed",
       100
      ],
      [
       "Amy",
       0
      ],
      [
       "Kim",
       55
      ]
     ]
    ],
    "expected": [
     "Zed",
     "Kim",
     "Amy"
    ]
   },
   {
    "args": [
     [
      [
       "x",
       -1
      ],
      [
       "y",
       2
      ],
      [
       "z",
       2
      ],
      [
       "w",
       3
      ]
     ]
    ],
    "expected": [
     "w",
     "y",
     "z",
     "x"
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "word-frequency",
  "title": "Word frequency",
  "topic": "Python basics",
  "difficulty": "Easy",
  "fn": "word_frequency",
  "statement": "Count the words in text, ignoring case, so \"The\" and \"the\" are the same word. Words are separated by spaces and have no punctuation. Return [word, count] pairs with the words in small letters, most frequent first; equal counts go in alphabetical order.",
  "hint": "text.lower().split() gives the words; a dict counts them.",
  "starter": "def word_frequency(text):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     "the cat and the hat"
    ],
    "expected": [
     [
      "the",
      2
     ],
     [
      "and",
      1
     ],
     [
      "cat",
      1
     ],
     [
      "hat",
      1
     ]
    ],
    "explain": ""
   },
   {
    "args": [
     "Go go GO"
    ],
    "expected": [
     [
      "go",
      3
     ]
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     ""
    ],
    "expected": []
   },
   {
    "args": [
     "one"
    ],
    "expected": [
     [
      "one",
      1
     ]
    ]
   },
   {
    "args": [
     "b a b a c"
    ],
    "expected": [
     [
      "a",
      2
     ],
     [
      "b",
      2
     ],
     [
      "c",
      1
     ]
    ]
   },
   {
    "args": [
     "  many   spaces here  "
    ],
    "expected": [
     [
      "here",
      1
     ],
     [
      "many",
      1
     ],
     [
      "spaces",
      1
     ]
    ]
   },
   {
    "args": [
     "Python is easy and python is fun"
    ],
    "expected": [
     [
      "is",
      2
     ],
     [
      "python",
      2
     ],
     [
      "and",
      1
     ],
     [
      "easy",
      1
     ],
     [
      "fun",
      1
     ]
    ]
   }
  ],
  "limitMs": 4000
 },
 {
  "id": "group-anagrams",
  "title": "Group anagrams",
  "topic": "Python basics",
  "difficulty": "Medium",
  "fn": "group_anagrams",
  "statement": "Put words that are anagrams of each other (the same letters in any order) into groups. Sort the words inside each group, then sort the list of groups with Python's normal sorting. Return the list of groups.",
  "hint": "Words that are anagrams have the same sorted letters, so ''.join(sorted(w)) makes a good dict key.",
  "starter": "def group_anagrams(words):\n    # write your code here\n    pass\n",
  "examples": [
   {
    "args": [
     [
      "eat",
      "tea",
      "tan",
      "ate",
      "nat",
      "bat"
     ]
    ],
    "expected": [
     [
      "ate",
      "eat",
      "tea"
     ],
     [
      "bat"
     ],
     [
      "nat",
      "tan"
     ]
    ],
    "explain": ""
   },
   {
    "args": [
     [
      "a"
     ]
    ],
    "expected": [
     [
      "a"
     ]
    ],
    "explain": ""
   }
  ],
  "hidden": [
   {
    "args": [
     []
    ],
    "expected": []
   },
   {
    "args": [
     [
      "abc",
      "bca",
      "cab"
     ]
    ],
    "expected": [
     [
      "abc",
      "bca",
      "cab"
     ]
    ]
   },
   {
    "args": [
     [
      "ab",
      "ba",
      "abc"
     ]
    ],
    "expected": [
     [
      "ab",
      "ba"
     ],
     [
      "abc"
     ]
    ]
   },
   {
    "args": [
     [
      "",
      ""
     ]
    ],
    "expected": [
     [
      "",
      ""
     ]
    ]
   },
   {
    "args": [
     [
      "listen",
      "silent",
      "enlist",
      "google",
      "gogole",
      "cat"
     ]
    ],
    "expected": [
     [
      "cat"
     ],
     [
      "enlist",
      "listen",
      "silent"
     ],
     [
      "gogole",
      "google"
     ]
    ]
   }
  ],
  "limitMs": 4000
 }
];

export const problemTopics = [...new Set(problems.map(problem => problem.topic))];

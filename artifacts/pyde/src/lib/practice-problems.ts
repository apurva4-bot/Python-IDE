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
 }
];

export const problemTopics = [...new Set(problems.map(problem => problem.topic))];

import type { Snippet } from '@workspace/api-client-react';

// Ready-made snippets for placement practice: number programs, strings, arrays, sorting, DSA and Python concepts.
// They ship with the app, so everyone sees them and nobody can delete them. Each one runs as it is.
type BuiltIn = Omit<Snippet, 'isCustom'>;

const list: BuiltIn[] = [
  {
    id: "builtin-reading-input-like-the-online-tests", category: "Test-day tips", title: "Reading input like the online tests",
    notes: "Most coding rounds (TCS NQT, Accenture, Infosys and others) feed input through stdin and compare your printed output exactly. Type the sample input in the Input tab, one line per input() call, then run.",
    code: `# Typical formats in coding rounds. Put the sample input in the Input tab.

n = int(input())                          # a single number:      5
nums = list(map(int, input().split()))    # numbers on one line:  1 2 3 4 5
name = input().strip()                    # a line of text:       hello world

print(n, nums, name)

# Many numbers spread over many lines, read all at once:
# import sys
# data = sys.stdin.read().split()
`,
  },
  {
    id: "builtin-fast-input-for-big-test-cases", category: "Test-day tips", title: "Fast input for big test cases",
    notes: "When input has 10^5 numbers or more, input() can be too slow. sys.stdin is much faster. Printing once with join is also faster than printing in a loop.",
    code: `import sys

def main():
    data = sys.stdin.read().split()
    if not data:                     # sample so it runs without input
        data = "5 1 2 3 4 5".split()
    n = int(data[0])
    nums = list(map(int, data[1:1 + n]))
    print(sum(nums))
    print(" ".join(str(x * 2) for x in nums))   # one print instead of n prints

main()
`,
  },
  {
    id: "builtin-time-complexity-cheat-sheet", category: "Test-day tips", title: "Time complexity cheat sheet",
    notes: "In tests, about 10^7 to 10^8 simple steps run in a second. Use the input size to guess the needed complexity before you code.",
    code: `# n up to ...      you can afford ...
# 10               O(n!) or O(2^n)  - try all orders / subsets
# 20               O(2^n)           - subsets, bitmasks
# 500              O(n^3)           - three nested loops
# 5,000            O(n^2)           - two nested loops
# 10^5 to 10^6     O(n log n)       - sorting, binary search, heaps
# 10^8             O(n) or O(log n) - one pass, maths formula

# Python operation costs:
# list: append O(1), pop() O(1), pop(0) O(n), x in list O(n)
# set/dict: add, remove, lookup O(1) on average
# sorted(list) O(n log n); heapq push/pop O(log n); deque appendleft/popleft O(1)
print("Check n first, then pick the approach.")
`,
  },
  {
    id: "builtin-prime-check", category: "Number programs", title: "Prime check",
    notes: "Only test divisors up to the square root: O(sqrt n). A classic first question.",
    code: `def is_prime(n):
    if n < 2:
        return False
    i = 2
    while i * i <= n:
        if n % i == 0:
            return False
        i += 1
    return True

print([x for x in range(1, 30) if is_prime(x)])
print(is_prime(97))
# Test version: n = int(input()); print("Prime" if is_prime(n) else "Not Prime")
`,
  },
  {
    id: "builtin-primes-up-to-n-sieve-of-eratosthenes", category: "Number programs", title: "Primes up to N (Sieve of Eratosthenes)",
    notes: "O(n log log n). Use it when many prime checks are needed, or to count primes in a range.",
    code: `def sieve(n):
    is_prime = [True] * (n + 1)
    is_prime[0:2] = [False, False]
    p = 2
    while p * p <= n:
        if is_prime[p]:
            for multiple in range(p * p, n + 1, p):
                is_prime[multiple] = False
        p += 1
    return [i for i, prime in enumerate(is_prime) if prime]

print(sieve(50))
print("Primes below 1000:", len(sieve(1000)))
`,
  },
  {
    id: "builtin-palindrome-number", category: "Number programs", title: "Palindrome number",
    notes: "Reverse the digits with % and //, without turning the number into a string. Interviewers often ask for this version.",
    code: `def is_palindrome(n):
    original, reverse = n, 0
    while n > 0:
        reverse = reverse * 10 + n % 10
        n //= 10
    return original == reverse

for x in (121, 123, 1221, 7):
    print(x, is_palindrome(x))
# Short Python way: str(n) == str(n)[::-1]
`,
  },
  {
    id: "builtin-armstrong-number", category: "Number programs", title: "Armstrong number",
    notes: "Sum of each digit raised to the number of digits equals the number. 153 = 1^3 + 5^3 + 3^3.",
    code: `def is_armstrong(n):
    digits = str(n)
    power = len(digits)
    return n == sum(int(d) ** power for d in digits)

print(is_armstrong(153), is_armstrong(9474), is_armstrong(123))
print([x for x in range(1, 1000) if is_armstrong(x)])
`,
  },
  {
    id: "builtin-fibonacci-series", category: "Number programs", title: "Fibonacci series",
    notes: "Loop version is O(n). The plain recursive version is O(2^n), so mention that if asked.",
    code: `def fibonacci(n):
    a, b = 0, 1
    series = []
    for _ in range(n):
        series.append(a)
        a, b = b, a + b
    return series

print(fibonacci(10))
# Test version: n = int(input()); print(*fibonacci(n))
`,
  },
  {
    id: "builtin-factorial-loop-and-recursion", category: "Number programs", title: "Factorial (loop and recursion)",
    notes: "Know both. Recursion uses O(n) stack space; Python stops at about 1000 levels.",
    code: `def factorial_loop(n):
    result = 1
    for i in range(2, n + 1):
        result *= i
    return result

def factorial_rec(n):
    return 1 if n <= 1 else n * factorial_rec(n - 1)

print(factorial_loop(5), factorial_rec(5))
print(factorial_loop(20))          # Python integers never overflow
`,
  },
  {
    id: "builtin-gcd-and-lcm", category: "Number programs", title: "GCD and LCM",
    notes: "Euclid's method is O(log n). LCM = a * b // GCD. math.gcd does the same.",
    code: `def gcd(a, b):
    while b:
        a, b = b, a % b
    return a

def lcm(a, b):
    return a * b // gcd(a, b)

print(gcd(48, 18), lcm(4, 6))
import math
print(math.gcd(48, 18), math.lcm(4, 6))
`,
  },
  {
    id: "builtin-sum-of-digits-and-reverse-a-number", category: "Number programs", title: "Sum of digits and reverse a number",
    notes: "Uses % 10 to take the last digit and // 10 to drop it. Used in many digit questions.",
    code: `def digit_sum(n):
    total = 0
    while n > 0:
        total += n % 10
        n //= 10
    return total

def reverse_number(n):
    rev = 0
    while n > 0:
        rev = rev * 10 + n % 10
        n //= 10
    return rev

print(digit_sum(12345), reverse_number(12345))
`,
  },
  {
    id: "builtin-leap-year", category: "Number programs", title: "Leap year",
    notes: "Divisible by 400, or by 4 but not by 100.",
    code: `def is_leap(year):
    return year % 400 == 0 or (year % 4 == 0 and year % 100 != 0)

for y in (1900, 2000, 2024, 2023):
    print(y, "Leap" if is_leap(y) else "Not leap")
`,
  },
  {
    id: "builtin-perfect-and-strong-numbers", category: "Number programs", title: "Perfect and strong numbers",
    notes: "Perfect: sum of proper divisors equals n (6, 28). Strong: sum of factorials of digits equals n (145).",
    code: `from math import factorial

def is_perfect(n):
    if n < 2:
        return False
    total = 1
    i = 2
    while i * i <= n:
        if n % i == 0:
            total += i
            if i != n // i:
                total += n // i
        i += 1
    return total == n

def is_strong(n):
    return n == sum(factorial(int(d)) for d in str(n))

print([x for x in range(1, 10000) if is_perfect(x)])
print(is_strong(145), is_strong(123))
`,
  },
  {
    id: "builtin-decimal-to-binary-and-back", category: "Number programs", title: "Decimal to binary and back",
    notes: "Repeated division by 2. Also know bin(), int(text, 2), oct() and hex().",
    code: `def to_binary(n):
    if n == 0:
        return "0"
    bits = ""
    while n > 0:
        bits = str(n % 2) + bits
        n //= 2
    return bits

print(to_binary(10), bin(10)[2:])
print(int("1010", 2), oct(10), hex(255))
`,
  },
  {
    id: "builtin-count-set-bits-and-power-of-two", category: "Number programs", title: "Count set bits and power of two",
    notes: "n & (n - 1) removes the lowest 1 bit. A power of two has exactly one 1 bit.",
    code: `def count_set_bits(n):
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count

def is_power_of_two(n):
    return n > 0 and n & (n - 1) == 0

print(count_set_bits(13), bin(13).count("1"))
print(is_power_of_two(16), is_power_of_two(18))
`,
  },
  {
    id: "builtin-palindrome-string", category: "Strings", title: "Palindrome string",
    notes: "Two pointers moving inwards, O(n). The second version ignores spaces, case and punctuation.",
    code: `def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True

def is_palindrome_clean(text):
    cleaned = [c.lower() for c in text if c.isalnum()]
    return cleaned == cleaned[::-1]

print(is_palindrome("madam"), is_palindrome("hello"))
print(is_palindrome_clean("A man, a plan, a canal: Panama"))
`,
  },
  {
    id: "builtin-anagram-check", category: "Strings", title: "Anagram check",
    notes: "Same letters with the same counts. Counter is O(n); sorting both is O(n log n).",
    code: `from collections import Counter

def is_anagram(a, b):
    return Counter(a.replace(" ", "").lower()) == Counter(b.replace(" ", "").lower())

print(is_anagram("listen", "silent"), is_anagram("Dormitory", "dirty room"), is_anagram("abc", "abd"))
`,
  },
  {
    id: "builtin-count-vowels-consonants-digits-and-spaces", category: "Strings", title: "Count vowels, consonants, digits and spaces",
    notes: "One pass with membership tests.",
    code: `def count_kinds(text):
    vowels = consonants = digits = spaces = 0
    for c in text:
        if c.lower() in "aeiou":
            vowels += 1
        elif c.isalpha():
            consonants += 1
        elif c.isdigit():
            digits += 1
        elif c == " ":
            spaces += 1
    return vowels, consonants, digits, spaces

print(count_kinds("Placement 2026 is coming"))
`,
  },
  {
    id: "builtin-reverse-words-in-a-sentence", category: "Strings", title: "Reverse words in a sentence",
    notes: "split() then join in reverse. Second version reverses each word but keeps the order.",
    code: `sentence = "I love coding in Python"
print(" ".join(sentence.split()[::-1]))
print(" ".join(word[::-1] for word in sentence.split()))
`,
  },
  {
    id: "builtin-character-frequency", category: "Strings", title: "Character frequency",
    notes: "Counter counts in O(n). most_common gives the top characters.",
    code: `from collections import Counter

text = "programming"
freq = Counter(text)
for ch in sorted(freq):
    print(ch, freq[ch])
print("Most common:", freq.most_common(2))

# Without Counter:
counts = {}
for ch in text:
    counts[ch] = counts.get(ch, 0) + 1
print(counts)
`,
  },
  {
    id: "builtin-first-non-repeating-character", category: "Strings", title: "First non-repeating character",
    notes: "Count first, then scan again in order. O(n).",
    code: `from collections import Counter

def first_unique(text):
    counts = Counter(text)
    for ch in text:
        if counts[ch] == 1:
            return ch
    return None

print(first_unique("swiss"), first_unique("aabb"))
`,
  },
  {
    id: "builtin-remove-duplicate-characters-keep-order", category: "Strings", title: "Remove duplicate characters, keep order",
    notes: "dict.fromkeys keeps first-seen order. A set alone would lose it.",
    code: `text = "programming"
print("".join(dict.fromkeys(text)))

seen, result = set(), []
for ch in text:
    if ch not in seen:
        seen.add(ch)
        result.append(ch)
print("".join(result))
`,
  },
  {
    id: "builtin-toggle-case-and-count-words", category: "Strings", title: "Toggle case and count words",
    notes: "swapcase, title, capitalize and split are common in string rounds.",
    code: `text = "hello World from PyDE"
print(text.swapcase())
print(text.title())
print("Words:", len(text.split()))
toggled = "".join(c.lower() if c.isupper() else c.upper() for c in text)
print(toggled)
`,
  },
  {
    id: "builtin-longest-substring-without-repeating-characters", category: "Strings", title: "Longest substring without repeating characters",
    notes: "Sliding window with the last index of each character. O(n). A favourite in product-company rounds.",
    code: `def longest_unique(s):
    last_seen = {}
    start = best = 0
    for i, ch in enumerate(s):
        if ch in last_seen and last_seen[ch] >= start:
            start = last_seen[ch] + 1
        last_seen[ch] = i
        best = max(best, i - start + 1)
    return best

print(longest_unique("abcabcbb"), longest_unique("bbbbb"), longest_unique("pwwkew"))
`,
  },
  {
    id: "builtin-string-compression-aaabb-to-a3b2", category: "Strings", title: "String compression (aaabb to a3b2)",
    notes: "Walk the string and count runs. groupby does the same in one line.",
    code: `def compress(s):
    if not s:
        return ""
    out, count = [], 1
    for i in range(1, len(s) + 1):
        if i < len(s) and s[i] == s[i - 1]:
            count += 1
        else:
            out.append(s[i - 1] + str(count))
            count = 1
    return "".join(out)

print(compress("aaabbc"))
from itertools import groupby
print("".join(f"{k}{len(list(g))}" for k, g in groupby("aaabbc")))
`,
  },
  {
    id: "builtin-largest-and-second-largest", category: "Arrays", title: "Largest and second largest",
    notes: "One pass, O(n), no sorting. Handles repeated largest values.",
    code: `def two_largest(nums):
    first = second = float("-inf")
    for x in nums:
        if x > first:
            first, second = x, first
        elif first > x > second:
            second = x
    return first, (second if second != float("-inf") else None)

print(two_largest([12, 35, 1, 10, 34, 1]))
print(two_largest([5, 5, 5]))
`,
  },
  {
    id: "builtin-reverse-and-rotate-an-array", category: "Arrays", title: "Reverse and rotate an array",
    notes: "Rotate right by k with slicing, or in place with three reversals (O(1) extra space).",
    code: `nums = [1, 2, 3, 4, 5, 6, 7]
print(nums[::-1])

def rotate_right(arr, k):
    k %= len(arr)
    return arr[-k:] + arr[:-k]

def rotate_in_place(arr, k):
    k %= len(arr)
    arr.reverse()
    arr[:k] = reversed(arr[:k])
    arr[k:] = reversed(arr[k:])
    return arr

print(rotate_right(nums, 3), rotate_in_place(nums[:], 3))
`,
  },
  {
    id: "builtin-missing-number-from-1-to-n", category: "Arrays", title: "Missing number from 1 to N",
    notes: "Expected sum minus actual sum, O(n). XOR also works and never overflows in other languages.",
    code: `def missing_number(nums, n):
    return n * (n + 1) // 2 - sum(nums)

print(missing_number([1, 2, 4, 5, 6], 6))
`,
  },
  {
    id: "builtin-find-duplicates", category: "Arrays", title: "Find duplicates",
    notes: "A set remembers what was seen. O(n) time, O(n) space.",
    code: `from collections import Counter

nums = [4, 3, 2, 7, 8, 2, 3, 1]
seen, dupes = set(), set()
for x in nums:
    if x in seen:
        dupes.add(x)
    seen.add(x)
print(sorted(dupes))
print([x for x, c in Counter(nums).items() if c > 1])
`,
  },
  {
    id: "builtin-maximum-subarray-sum-kadane", category: "Arrays", title: "Maximum subarray sum (Kadane)",
    notes: "Keep the best sum ending here; restart when it drops below the current number. O(n). Very common.",
    code: `def max_subarray(nums):
    best = current = nums[0]
    for x in nums[1:]:
        current = max(x, current + x)
        best = max(best, current)
    return best

print(max_subarray([-2, 1, -3, 4, -1, 2, 1, -5, 4]))   # 6, from [4, -1, 2, 1]
`,
  },
  {
    id: "builtin-two-sum", category: "Arrays", title: "Two sum",
    notes: "Store each number's index in a dict and look for target - x. O(n) instead of O(n^2).",
    code: `def two_sum(nums, target):
    index_of = {}
    for i, x in enumerate(nums):
        if target - x in index_of:
            return index_of[target - x], i
        index_of[x] = i
    return None

print(two_sum([2, 7, 11, 15], 9))
print(two_sum([3, 2, 4], 6))
`,
  },
  {
    id: "builtin-move-zeros-to-the-end", category: "Arrays", title: "Move zeros to the end",
    notes: "Two pointers keep the order of the other numbers. O(n), in place.",
    code: `def move_zeros(nums):
    write = 0
    for x in nums:
        if x != 0:
            nums[write] = x
            write += 1
    for i in range(write, len(nums)):
        nums[i] = 0
    return nums

print(move_zeros([0, 1, 0, 3, 12]))
`,
  },
  {
    id: "builtin-sort-0s-1s-and-2s-dutch-flag", category: "Arrays", title: "Sort 0s, 1s and 2s (Dutch flag)",
    notes: "One pass with three pointers, no sort call. O(n).",
    code: `def sort_012(nums):
    low, mid, high = 0, 0, len(nums) - 1
    while mid <= high:
        if nums[mid] == 0:
            nums[low], nums[mid] = nums[mid], nums[low]
            low += 1
            mid += 1
        elif nums[mid] == 1:
            mid += 1
        else:
            nums[mid], nums[high] = nums[high], nums[mid]
            high -= 1
    return nums

print(sort_012([2, 0, 2, 1, 1, 0]))
`,
  },
  {
    id: "builtin-leaders-in-an-array", category: "Arrays", title: "Leaders in an array",
    notes: "A leader is bigger than everything to its right. Scan from the right. O(n).",
    code: `def leaders(nums):
    result, best = [], float("-inf")
    for x in reversed(nums):
        if x > best:
            result.append(x)
            best = x
    return result[::-1]

print(leaders([16, 17, 4, 3, 5, 2]))
`,
  },
  {
    id: "builtin-merge-two-sorted-arrays", category: "Arrays", title: "Merge two sorted arrays",
    notes: "Two pointers, O(n + m). The same step is used inside merge sort.",
    code: `def merge(a, b):
    i = j = 0
    out = []
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            out.append(a[i]); i += 1
        else:
            out.append(b[j]); j += 1
    return out + a[i:] + b[j:]

print(merge([1, 3, 5, 7], [2, 4, 6]))
`,
  },
  {
    id: "builtin-subarray-with-a-given-sum-prefix-sums", category: "Arrays", title: "Subarray with a given sum (prefix sums)",
    notes: "Count subarrays summing to k using running sums in a dict. Works with negatives. O(n).",
    code: `from collections import defaultdict

def count_subarrays(nums, k):
    seen = defaultdict(int)
    seen[0] = 1
    total = count = 0
    for x in nums:
        total += x
        count += seen[total - k]
        seen[total] += 1
    return count

print(count_subarrays([1, 2, 3], 3), count_subarrays([1, -1, 1, 1], 2))
`,
  },
  {
    id: "builtin-matrix-transpose-rotate-90-and-spiral", category: "Arrays", title: "Matrix: transpose, rotate 90 and spiral",
    notes: "zip(*m) transposes. Spiral order is a frequent coding-round question.",
    code: `m = [[1, 2, 3],
     [4, 5, 6],
     [7, 8, 9]]
print([list(row) for row in zip(*m)])          # transpose
print([list(row)[::-1] for row in zip(*m)])    # rotate 90 clockwise

def spiral(matrix):
    out = []
    while matrix:
        out += matrix.pop(0)
        matrix = [list(row) for row in zip(*matrix)][::-1]
    return out

print(spiral([row[:] for row in m]))
`,
  },
  {
    id: "builtin-binary-search", category: "Searching & sorting", title: "Binary search",
    notes: "Only on sorted data. O(log n). bisect is Python's ready-made version.",
    code: `def binary_search(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        if arr[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1

arr = [2, 5, 8, 12, 16, 23, 38, 56]
print(binary_search(arr, 23), binary_search(arr, 7))
import bisect
print(bisect.bisect_left(arr, 23))
`,
  },
  {
    id: "builtin-bubble-sort", category: "Searching & sorting", title: "Bubble sort",
    notes: "O(n^2). Stops early when a pass makes no swaps, so sorted input is O(n).",
    code: `def bubble_sort(arr):
    arr = arr[:]
    for i in range(len(arr)):
        swapped = False
        for j in range(len(arr) - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr

print(bubble_sort([64, 34, 25, 12, 22, 11, 90]))
`,
  },
  {
    id: "builtin-selection-and-insertion-sort", category: "Searching & sorting", title: "Selection and insertion sort",
    notes: "Both O(n^2). Insertion sort is fast on nearly sorted data; selection sort makes the fewest swaps.",
    code: `def selection_sort(arr):
    arr = arr[:]
    for i in range(len(arr)):
        smallest = min(range(i, len(arr)), key=arr.__getitem__)
        arr[i], arr[smallest] = arr[smallest], arr[i]
    return arr

def insertion_sort(arr):
    arr = arr[:]
    for i in range(1, len(arr)):
        key, j = arr[i], i - 1
        while j >= 0 and arr[j] > key:
            arr[j + 1] = arr[j]
            j -= 1
        arr[j + 1] = key
    return arr

data = [29, 10, 14, 37, 13]
print(selection_sort(data), insertion_sort(data))
`,
  },
  {
    id: "builtin-merge-sort", category: "Searching & sorting", title: "Merge sort",
    notes: "Divide, sort halves, merge. Always O(n log n), stable, O(n) extra space.",
    code: `def merge_sort(arr):
    if len(arr) <= 1:
        return arr
    mid = len(arr) // 2
    left, right = merge_sort(arr[:mid]), merge_sort(arr[mid:])
    out, i, j = [], 0, 0
    while i < len(left) and j < len(right):
        if left[i] <= right[j]:
            out.append(left[i]); i += 1
        else:
            out.append(right[j]); j += 1
    return out + left[i:] + right[j:]

print(merge_sort([38, 27, 43, 3, 9, 82, 10]))
`,
  },
  {
    id: "builtin-quick-sort", category: "Searching & sorting", title: "Quick sort",
    notes: "Average O(n log n), worst O(n^2) when the pivot is always the smallest or largest.",
    code: `def quick_sort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    return (quick_sort([x for x in arr if x < pivot])
            + [x for x in arr if x == pivot]
            + quick_sort([x for x in arr if x > pivot]))

print(quick_sort([10, 7, 8, 9, 1, 5]))
`,
  },
  {
    id: "builtin-sorting-with-keys", category: "Searching & sorting", title: "Sorting with keys",
    notes: "sorted(..., key=...) sorts by anything. Python's sort is stable, so ties keep their order.",
    code: `students = [("Asha", 82), ("Ravi", 91), ("Meera", 82), ("John", 75)]
print(sorted(students, key=lambda s: s[1], reverse=True))        # by marks
print(sorted(students, key=lambda s: (-s[1], s[0])))              # marks high to low, then name
words = ["banana", "kiwi", "apple", "fig"]
print(sorted(words, key=len))
`,
  },
  {
    id: "builtin-kth-largest-element", category: "Searching & sorting", title: "Kth largest element",
    notes: "A heap of size k gives O(n log k). heapq.nlargest does it for you.",
    code: `import heapq

def kth_largest(nums, k):
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]

nums = [3, 2, 1, 5, 6, 4]
print(kth_largest(nums, 2), heapq.nlargest(2, nums)[-1])
`,
  },
  {
    id: "builtin-star-pyramid-patterns", category: "Recursion & patterns", title: "Star pyramid patterns",
    notes: "Pattern printing is common in service-company rounds. Work out spaces and stars per row first.",
    code: `n = 4
for i in range(1, n + 1):          # right triangle
    print("*" * i)
print()
for i in range(1, n + 1):          # pyramid
    print(" " * (n - i) + "*" * (2 * i - 1))
print()
for i in range(n, 0, -1):          # inverted pyramid
    print(" " * (n - i) + "*" * (2 * i - 1))
`,
  },
  {
    id: "builtin-number-patterns-and-floyd-s-triangle", category: "Recursion & patterns", title: "Number patterns and Floyd's triangle",
    notes: "Keep a counter across rows for Floyd's triangle.",
    code: `n = 4
for i in range(1, n + 1):
    print(" ".join(str(j) for j in range(1, i + 1)))
print()
count = 1
for i in range(1, n + 1):          # Floyd's triangle
    row = []
    for _ in range(i):
        row.append(str(count))
        count += 1
    print(" ".join(row))
`,
  },
  {
    id: "builtin-pascal-s-triangle", category: "Recursion & patterns", title: "Pascal's triangle",
    notes: "Each number is the sum of the two above it.",
    code: `def pascal(n):
    rows = [[1]]
    for _ in range(n - 1):
        prev = rows[-1]
        rows.append([1] + [prev[i] + prev[i + 1] for i in range(len(prev) - 1)] + [1])
    return rows

for row in pascal(5):
    print(" ".join(map(str, row)).center(20))
`,
  },
  {
    id: "builtin-tower-of-hanoi", category: "Recursion & patterns", title: "Tower of Hanoi",
    notes: "2^n - 1 moves. Shows how recursion breaks a problem into smaller copies of itself.",
    code: `def hanoi(n, source, target, spare, moves):
    if n == 0:
        return
    hanoi(n - 1, source, spare, target, moves)
    moves.append(f"Move disk {n} from {source} to {target}")
    hanoi(n - 1, spare, target, source, moves)

moves = []
hanoi(3, "A", "C", "B", moves)
print("\\n".join(moves))
print("Total moves:", len(moves))
`,
  },
  {
    id: "builtin-all-subsets-and-permutations", category: "Recursion & patterns", title: "All subsets and permutations",
    notes: "Backtracking: choose, explore, un-choose. itertools gives the same results.",
    code: `def subsets(nums):
    result = []
    def build(i, current):
        if i == len(nums):
            result.append(current[:])
            return
        build(i + 1, current)            # skip nums[i]
        current.append(nums[i])
        build(i + 1, current)            # take nums[i]
        current.pop()
    build(0, [])
    return result

print(subsets([1, 2, 3]))
from itertools import combinations, permutations
print(["".join(p) for p in permutations("abc")])
print(list(combinations([1, 2, 3, 4], 2)))
`,
  },
  {
    id: "builtin-n-queens", category: "Recursion & patterns", title: "N-Queens",
    notes: "Classic backtracking: place one queen per row and skip attacked columns and diagonals.",
    code: `def n_queens(n):
    solutions, cols, diag1, diag2 = [], set(), set(), set()
    board = []
    def place(row):
        if row == n:
            solutions.append(["." * c + "Q" + "." * (n - c - 1) for c in board])
            return
        for c in range(n):
            if c in cols or row - c in diag1 or row + c in diag2:
                continue
            cols.add(c); diag1.add(row - c); diag2.add(row + c); board.append(c)
            place(row + 1)
            cols.remove(c); diag1.remove(row - c); diag2.remove(row + c); board.pop()
    place(0)
    return solutions

result = n_queens(4)
print(len(result), "solutions")
print("\\n".join(result[0]))
`,
  },
  {
    id: "builtin-balanced-parentheses", category: "Stack, queue & linked list", title: "Balanced parentheses",
    notes: "Push opening brackets, pop on closing ones. O(n). Very common.",
    code: `def is_balanced(text):
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in text:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return not stack

for s in ("{[()]}", "([)]", "((", "a(b)c"):
    print(s, is_balanced(s))
`,
  },
  {
    id: "builtin-stack-and-queue-in-python", category: "Stack, queue & linked list", title: "Stack and queue in Python",
    notes: "Use a list as a stack. Use collections.deque as a queue: popping from the front of a list is O(n).",
    code: `from collections import deque

stack = []
stack.append(1); stack.append(2); stack.append(3)
print("stack pop:", stack.pop(), "top now:", stack[-1])

queue = deque()
queue.append("a"); queue.append("b"); queue.append("c")
print("queue pop:", queue.popleft(), "front now:", queue[0])
`,
  },
  {
    id: "builtin-next-greater-element-monotonic-stack", category: "Stack, queue & linked list", title: "Next greater element (monotonic stack)",
    notes: "Keep a stack of indices still waiting for a bigger number. O(n).",
    code: `def next_greater(nums):
    result = [-1] * len(nums)
    stack = []
    for i, x in enumerate(nums):
        while stack and nums[stack[-1]] < x:
            result[stack.pop()] = x
        stack.append(i)
    return result

print(next_greater([4, 5, 2, 25]))
print(next_greater([13, 7, 6, 12]))
`,
  },
  {
    id: "builtin-linked-list-build-print-and-reverse", category: "Stack, queue & linked list", title: "Linked list: build, print and reverse",
    notes: "Reverse with three pointers: prev, current, next. O(n) time, O(1) space.",
    code: `class Node:
    def __init__(self, value, next=None):
        self.value = value
        self.next = next

def build(values):
    head = None
    for v in reversed(values):
        head = Node(v, head)
    return head

def show(head):
    out = []
    while head:
        out.append(str(head.value))
        head = head.next
    return " -> ".join(out) or "empty"

def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev

head = build([1, 2, 3, 4, 5])
print(show(head))
print(show(reverse(head)))
`,
  },
  {
    id: "builtin-linked-list-middle-node-and-cycle-check", category: "Stack, queue & linked list", title: "Linked list: middle node and cycle check",
    notes: "Slow and fast pointers. Fast moves two steps; they meet if there is a cycle.",
    code: `class Node:
    def __init__(self, value):
        self.value, self.next = value, None

nodes = [Node(i) for i in range(1, 6)]
for a, b in zip(nodes, nodes[1:]):
    a.next = b
head = nodes[0]

def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
    return slow.value

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:
            return True
    return False

print("middle:", middle(head), "cycle:", has_cycle(head))
nodes[-1].next = nodes[1]
print("cycle after linking the end back:", has_cycle(head))
`,
  },
  {
    id: "builtin-lru-cache", category: "Stack, queue & linked list", title: "LRU cache",
    notes: "OrderedDict keeps use order: move a key to the end when used, drop the oldest when full.",
    code: `from collections import OrderedDict

class LRUCache:
    def __init__(self, capacity):
        self.capacity, self.items = capacity, OrderedDict()

    def get(self, key):
        if key not in self.items:
            return -1
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key, value):
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)

cache = LRUCache(2)
cache.put(1, "one"); cache.put(2, "two")
cache.get(1)
cache.put(3, "three")          # removes 2, the least recently used
print(cache.get(2), cache.get(1), cache.get(3))
`,
  },
  {
    id: "builtin-binary-tree-traversals", category: "Trees & graphs", title: "Binary tree traversals",
    notes: "Inorder (left, root, right), preorder, postorder, and level order with a queue.",
    code: `from collections import deque

class Node:
    def __init__(self, value, left=None, right=None):
        self.value, self.left, self.right = value, left, right

#        1
#      2   3
#     4 5
root = Node(1, Node(2, Node(4), Node(5)), Node(3))

def inorder(n):   return inorder(n.left) + [n.value] + inorder(n.right) if n else []
def preorder(n):  return [n.value] + preorder(n.left) + preorder(n.right) if n else []
def postorder(n): return postorder(n.left) + postorder(n.right) + [n.value] if n else []

def level_order(root):
    out, queue = [], deque([root])
    while queue:
        n = queue.popleft()
        out.append(n.value)
        queue.extend(child for child in (n.left, n.right) if child)
    return out

print(inorder(root), preorder(root), postorder(root), level_order(root))
`,
  },
  {
    id: "builtin-tree-height-and-binary-search-tree", category: "Trees & graphs", title: "Tree height and binary search tree",
    notes: "Height is 1 + the taller subtree. In a BST, smaller values go left and bigger go right.",
    code: `class Node:
    def __init__(self, value):
        self.value, self.left, self.right = value, None, None

def insert(root, value):
    if root is None:
        return Node(value)
    if value < root.value:
        root.left = insert(root.left, value)
    else:
        root.right = insert(root.right, value)
    return root

def height(n):
    return 0 if n is None else 1 + max(height(n.left), height(n.right))

def search(n, value):
    while n and n.value != value:
        n = n.left if value < n.value else n.right
    return n is not None

root = None
for v in [50, 30, 70, 20, 40, 60, 80]:
    root = insert(root, v)
print("height:", height(root), "has 60:", search(root, 60), "has 65:", search(root, 65))
`,
  },
  {
    id: "builtin-graph-bfs-and-dfs", category: "Trees & graphs", title: "Graph BFS and DFS",
    notes: "BFS uses a queue and finds shortest paths in unweighted graphs. DFS goes deep first.",
    code: `from collections import deque

graph = {"A": ["B", "C"], "B": ["D", "E"], "C": ["F"], "D": [], "E": ["F"], "F": []}

def bfs(start):
    seen, order, queue = {start}, [], deque([start])
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            if nxt not in seen:
                seen.add(nxt)
                queue.append(nxt)
    return order

def dfs(node, seen=None):
    seen = seen if seen is not None else []
    seen.append(node)
    for nxt in graph[node]:
        if nxt not in seen:
            dfs(nxt, seen)
    return seen

print("BFS:", bfs("A"))
print("DFS:", dfs("A"))
`,
  },
  {
    id: "builtin-number-of-islands-grid-dfs", category: "Trees & graphs", title: "Number of islands (grid DFS)",
    notes: "Each unvisited 1 starts a new island; flood-fill its neighbours. Grid questions appear often.",
    code: `def count_islands(grid):
    rows, cols = len(grid), len(grid[0])
    seen = set()
    def fill(r, c):
        if r < 0 or c < 0 or r >= rows or c >= cols or grid[r][c] == 0 or (r, c) in seen:
            return
        seen.add((r, c))
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            fill(r + dr, c + dc)
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1 and (r, c) not in seen:
                islands += 1
                fill(r, c)
    return islands

grid = [[1, 1, 0, 0],
        [1, 0, 0, 1],
        [0, 0, 1, 1],
        [0, 0, 0, 0]]
print(count_islands(grid))
`,
  },
  {
    id: "builtin-shortest-path-dijkstra", category: "Trees & graphs", title: "Shortest path (Dijkstra)",
    notes: "A min-heap always expands the nearest node next. For non-negative weights. O((V + E) log V).",
    code: `import heapq

graph = {"A": [("B", 4), ("C", 1)], "B": [("D", 1)], "C": [("B", 2), ("D", 5)], "D": []}

def dijkstra(start):
    dist = {node: float("inf") for node in graph}
    dist[start] = 0
    heap = [(0, start)]
    while heap:
        d, node = heapq.heappop(heap)
        if d > dist[node]:
            continue
        for nxt, weight in graph[node]:
            if d + weight < dist[nxt]:
                dist[nxt] = d + weight
                heapq.heappush(heap, (dist[nxt], nxt))
    return dist

print(dijkstra("A"))
`,
  },
  {
    id: "builtin-detect-a-cycle-and-topological-sort", category: "Trees & graphs", title: "Detect a cycle and topological sort",
    notes: "Kahn's method: repeatedly take nodes with no incoming edges. If some are left over, there is a cycle.",
    code: `from collections import deque

def topo_sort(n, edges):
    graph = [[] for _ in range(n)]
    indegree = [0] * n
    for a, b in edges:
        graph[a].append(b)
        indegree[b] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == n else "cycle found"

print(topo_sort(4, [(0, 1), (1, 2), (0, 3), (3, 2)]))
print(topo_sort(3, [(0, 1), (1, 2), (2, 0)]))
`,
  },
  {
    id: "builtin-climbing-stairs-and-memoization", category: "Dynamic programming", title: "Climbing stairs and memoization",
    notes: "ways(n) = ways(n-1) + ways(n-2). lru_cache turns slow recursion into O(n).",
    code: `from functools import lru_cache

@lru_cache(maxsize=None)
def ways(n):
    return 1 if n <= 1 else ways(n - 1) + ways(n - 2)

def ways_loop(n):
    a, b = 1, 1
    for _ in range(n):
        a, b = b, a + b
    return a

print(ways(10), ways_loop(10), ways(80))
`,
  },
  {
    id: "builtin-coin-change", category: "Dynamic programming", title: "Coin change",
    notes: "Fewest coins for an amount, and the number of ways. Both fill a table from 0 up to the amount.",
    code: `def min_coins(coins, amount):
    best = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                best[a] = min(best[a], best[a - c] + 1)
    return best[amount] if best[amount] != float("inf") else -1

def count_ways(coins, amount):
    ways = [1] + [0] * amount
    for c in coins:
        for a in range(c, amount + 1):
            ways[a] += ways[a - c]
    return ways[amount]

print(min_coins([1, 2, 5], 11), count_ways([1, 2, 5], 5))
`,
  },
  {
    id: "builtin-0-1-knapsack", category: "Dynamic programming", title: "0/1 knapsack",
    notes: "Best value within a weight limit, each item used once. Loop weights downwards for a 1D table.",
    code: `def knapsack(weights, values, capacity):
    best = [0] * (capacity + 1)
    for w, v in zip(weights, values):
        for cap in range(capacity, w - 1, -1):
            best[cap] = max(best[cap], best[cap - w] + v)
    return best[capacity]

print(knapsack([1, 3, 4, 5], [1, 4, 5, 7], 7))
`,
  },
  {
    id: "builtin-longest-common-subsequence", category: "Dynamic programming", title: "Longest common subsequence",
    notes: "Table of prefix lengths: match adds 1 to the diagonal, else take the bigger neighbour. O(n * m).",
    code: `def lcs(a, b):
    table = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                table[i][j] = table[i - 1][j - 1] + 1
            else:
                table[i][j] = max(table[i - 1][j], table[i][j - 1])
    return table[-1][-1]

print(lcs("ABCBDAB", "BDCABA"), lcs("placement", "planet"))
`,
  },
  {
    id: "builtin-longest-increasing-subsequence", category: "Dynamic programming", title: "Longest increasing subsequence",
    notes: "O(n log n) with binary search over the smallest possible tail for each length.",
    code: `import bisect

def lis(nums):
    tails = []
    for x in nums:
        i = bisect.bisect_left(tails, x)
        if i == len(tails):
            tails.append(x)
        else:
            tails[i] = x
    return len(tails)

print(lis([10, 9, 2, 5, 3, 7, 101, 18]))
`,
  },
  {
    id: "builtin-house-robber-and-max-sum-without-adjacent", category: "Dynamic programming", title: "House robber and max sum without adjacent",
    notes: "At each house: skip it, or take it plus the best from two houses back.",
    code: `def rob(houses):
    take = skip = 0
    for money in houses:
        take, skip = skip + money, max(take, skip)
    return max(take, skip)

print(rob([2, 7, 9, 3, 1]), rob([5, 5, 10, 100, 10, 5]))
`,
  },
  {
    id: "builtin-edit-distance", category: "Dynamic programming", title: "Edit distance",
    notes: "Fewest inserts, deletes and replaces to turn one word into another.",
    code: `def edit_distance(a, b):
    prev = list(range(len(b) + 1))
    for i in range(1, len(a) + 1):
        cur = [i] + [0] * len(b)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                cur[j] = prev[j - 1]
            else:
                cur[j] = 1 + min(prev[j], cur[j - 1], prev[j - 1])
        prev = cur
    return prev[-1]

print(edit_distance("horse", "ros"), edit_distance("kitten", "sitting"))
`,
  },
  {
    id: "builtin-oop-class-inheritance-polymorphism", category: "Python concepts", title: "OOP: class, inheritance, polymorphism",
    notes: "The four pillars: encapsulation, abstraction, inheritance, polymorphism. Asked in almost every technical interview.",
    code: `class Employee:
    company = "PyDE Labs"                 # class variable, shared

    def __init__(self, name, salary):
        self.name = name                  # instance variables
        self._salary = salary             # "protected" by convention

    def describe(self):
        return f"{self.name} works at {self.company}"

    def bonus(self):
        return self._salary * 0.10

class Manager(Employee):                  # inheritance
    def __init__(self, name, salary, team):
        super().__init__(name, salary)
        self.team = team

    def bonus(self):                      # overriding = polymorphism
        return self._salary * 0.20 + 1000 * len(self.team)

for person in (Employee("Asha", 50000), Manager("Ravi", 90000, ["Asha", "John"])):
    print(person.describe(), "- bonus:", person.bonus())
`,
  },
  {
    id: "builtin-dunder-methods-property-and-abstract-class", category: "Python concepts", title: "Dunder methods, property and abstract class",
    notes: "__str__, __len__, __eq__ make objects feel built in. @property guards an attribute. ABC forces subclasses to implement a method.",
    code: `from abc import ABC, abstractmethod

class Shape(ABC):
    @abstractmethod
    def area(self): ...

class Rectangle(Shape):
    def __init__(self, w, h):
        self.w, self.h = w, h
    def area(self):
        return self.w * self.h
    def __str__(self):
        return f"Rectangle({self.w} x {self.h})"
    def __eq__(self, other):
        return self.area() == other.area()

class Account:
    def __init__(self):
        self._balance = 0
    @property
    def balance(self):
        return self._balance
    @balance.setter
    def balance(self, value):
        if value < 0:
            raise ValueError("Balance cannot be negative")
        self._balance = value

print(Rectangle(2, 3), Rectangle(2, 3).area(), Rectangle(2, 3) == Rectangle(3, 2))
acc = Account(); acc.balance = 500; print(acc.balance)
try:
    Shape()
except TypeError as error:
    print("TypeError:", error)
`,
  },
  {
    id: "builtin-list-dict-and-set-comprehensions", category: "Python concepts", title: "List, dict and set comprehensions",
    notes: "Shorter and usually faster than building with a loop.",
    code: `nums = range(1, 11)
squares = [n * n for n in nums]
evens = [n for n in nums if n % 2 == 0]
square_of = {n: n * n for n in nums if n <= 5}
letters = {c for c in "placement"}
matrix = [[r * 3 + c for c in range(3)] for r in range(3)]
print(squares, evens, square_of, sorted(letters), matrix, sep="\\n")
`,
  },
  {
    id: "builtin-lambda-map-filter-reduce-and-zip", category: "Python concepts", title: "lambda, map, filter, reduce and zip",
    notes: "Functional tools interviewers like to ask about.",
    code: `from functools import reduce

nums = [1, 2, 3, 4, 5]
print(list(map(lambda x: x * 2, nums)))
print(list(filter(lambda x: x % 2, nums)))
print(reduce(lambda a, b: a * b, nums))
names, marks = ["Asha", "Ravi"], [88, 92]
print(dict(zip(names, marks)))
print(list(enumerate(names, start=1)))
`,
  },
  {
    id: "builtin-exception-handling", category: "Python concepts", title: "Exception handling",
    notes: "try / except / else / finally, raising your own error, and custom exception classes.",
    code: `class InsufficientFunds(Exception):
    pass

def withdraw(balance, amount):
    if amount > balance:
        raise InsufficientFunds(f"Need {amount - balance} more")
    return balance - amount

for value in ("10", "abc", "0"):
    try:
        result = 100 / int(value)
    except ValueError:
        print(value, "-> not a number")
    except ZeroDivisionError:
        print(value, "-> cannot divide by zero")
    else:
        print(value, "->", result)
    finally:
        pass                          # always runs, e.g. to close a file

try:
    withdraw(100, 150)
except InsufficientFunds as error:
    print("Error:", error)
`,
  },
  {
    id: "builtin-generators-and-iterators", category: "Python concepts", title: "Generators and iterators",
    notes: "yield produces values one at a time, so huge sequences use almost no memory.",
    code: `def countdown(n):
    while n > 0:
        yield n
        n -= 1

print(list(countdown(5)))
squares = (x * x for x in range(10**6))      # generator expression, nothing computed yet
print(next(squares), next(squares), sum(x for x in range(101)))

it = iter([10, 20])
print(next(it), next(it), next(it, "done"))
`,
  },
  {
    id: "builtin-decorators", category: "Python concepts", title: "Decorators",
    notes: "A function that wraps another to add behaviour, like timing or logging.",
    code: `import time
from functools import wraps

def timer(func):
    @wraps(func)
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = func(*args, **kwargs)
        print(f"{func.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper

@timer
def slow_sum(n):
    return sum(range(n))

print(slow_sum(1_000_000))
`,
  },
  {
    id: "builtin-mutable-vs-immutable-copy-vs-deepcopy", category: "Python concepts", title: "Mutable vs immutable, copy vs deepcopy",
    notes: "Lists and dicts can change in place; tuples and strings cannot. A shallow copy still shares inner lists.",
    code: `import copy

a = [1, 2, [3, 4]]
b = a                     # same object
c = copy.copy(a)          # new outer list, shared inner list
d = copy.deepcopy(a)      # fully separate
a[2].append(5)
print(b, c, d)
print(a is b, a is c, a == d)

def add_item(item, box=None):     # never use box=[] as a default
    box = [] if box is None else box
    box.append(item)
    return box
print(add_item(1), add_item(2))
`,
  },
  {
    id: "builtin-args-kwargs-and-unpacking", category: "Python concepts", title: "*args, **kwargs and unpacking",
    notes: "Collect any number of arguments, and spread lists or dicts into calls.",
    code: `def report(title, *scores, **details):
    print(title, scores, details)

report("Round 1", 80, 90, 75, college="ABC", year=2026)
nums = [3, 1, 2]
print(max(*nums), sorted(nums))
first, *middle, last = [1, 2, 3, 4, 5]
print(first, middle, last)
merged = {**{"a": 1}, **{"b": 2}}
print(merged)
`,
  },
  {
    id: "builtin-useful-collections-counter-defaultdict-deque-heapq", category: "Python concepts", title: "Useful collections: Counter, defaultdict, deque, heapq",
    notes: "Ready-made tools that save time in coding rounds.",
    code: `from collections import Counter, defaultdict, deque
import heapq

print(Counter("mississippi").most_common(2))

groups = defaultdict(list)
for word in ["apple", "avocado", "banana", "blueberry"]:
    groups[word[0]].append(word)
print(dict(groups))

window = deque(maxlen=3)
for x in range(6):
    window.append(x)
print(list(window))

nums = [5, 1, 8, 3]
heapq.heapify(nums)
print(heapq.heappop(nums), heapq.nsmallest(2, [5, 1, 8, 3]))
`,
  },
];

export const placementSnippets: Snippet[] = list.map(snippet => ({ ...snippet, isCustom: false }));
export const placementCategories = [...new Set(list.map(snippet => snippet.category))];

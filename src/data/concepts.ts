export type Category = "algorithm" | "data-structure" | "language";

export interface Concept {
  id: string;
  title: string;
  category: Category;
  difficulty: "beginner" | "intermediate" | "advanced";
  description: string;
  timeComplexity?: string;
  spaceComplexity?: string;
  useCases: string[];
  relatedProblems: string[];
  content: string;
  codeExamples: {
    language: string;
    code: string;
  }[];
}

export const concepts: Concept[] = [
  // 알고리즘
  {
    id: "binary-search",
    title: "이분 탐색 (Binary Search)",
    category: "algorithm",
    difficulty: "beginner",
    description: "정렬된 배열에서 특정 값을 O(log n) 시간에 찾는 알고리즘",
    timeComplexity: "O(log n)",
    spaceComplexity: "O(1)",
    useCases: [
      "정렬된 배열에서 특정 값 찾기",
      "특정 조건을 만족하는 최솟값/최댓값 찾기 (파라메트릭 서치)",
      "Lower bound / Upper bound 구하기",
    ],
    relatedProblems: ["백준 1920", "백준 2805", "프로그래머스 입국심사"],
    content: `## 이분 탐색이란?

이분 탐색은 **정렬된 배열**에서 특정 값을 찾는 알고리즘입니다.
매 단계마다 탐색 범위를 절반으로 줄여나가므로 O(log n)의 시간복잡도를 가집니다.

## 동작 원리

1. 배열의 중간 요소를 선택합니다.
2. 찾는 값과 중간 요소를 비교합니다.
3. 찾는 값이 중간 요소보다 작으면 왼쪽 절반을, 크면 오른쪽 절반을 탐색합니다.
4. 값을 찾거나 탐색 범위가 없어질 때까지 반복합니다.

## 주의사항

- **배열이 정렬되어 있어야 합니다**
- left, right, mid 변수의 범위와 조건을 정확히 설정해야 합니다
- 무한 루프에 빠지지 않도록 종료 조건을 확인하세요

## 파라메트릭 서치

이분 탐색을 응용하여 "조건을 만족하는 최솟값/최댓값"을 찾을 수 있습니다.
예: "M개 이상을 만들 수 있는 나무 높이의 최댓값"`,
    codeExamples: [
      {
        language: "python",
        code: `def binary_search(arr, target):
    left, right = 0, len(arr) - 1

    while left <= right:
        mid = (left + right) // 2

        if arr[mid] == target:
            return mid  # 찾음
        elif arr[mid] < target:
            left = mid + 1  # 오른쪽 탐색
        else:
            right = mid - 1  # 왼쪽 탐색

    return -1  # 못 찾음

# 파라메트릭 서치 예시: 조건을 만족하는 최댓값
def parametric_search(arr, condition):
    left, right = 0, max(arr)
    answer = 0

    while left <= right:
        mid = (left + right) // 2

        if condition(mid):  # 조건 만족
            answer = mid
            left = mid + 1  # 더 큰 값 시도
        else:
            right = mid - 1

    return answer`,
      },
      {
        language: "javascript",
        code: `function binarySearch(arr, target) {
    let left = 0;
    let right = arr.length - 1;

    while (left <= right) {
        const mid = Math.floor((left + right) / 2);

        if (arr[mid] === target) {
            return mid;  // 찾음
        } else if (arr[mid] < target) {
            left = mid + 1;  // 오른쪽 탐색
        } else {
            right = mid - 1;  // 왼쪽 탐색
        }
    }

    return -1;  // 못 찾음
}`,
      },
    ],
  },
  {
    id: "dfs-bfs",
    title: "DFS & BFS",
    category: "algorithm",
    difficulty: "beginner",
    description: "그래프/트리 탐색의 기본이 되는 두 가지 알고리즘",
    timeComplexity: "O(V + E)",
    spaceComplexity: "O(V)",
    useCases: [
      "그래프 탐색 및 연결 요소 찾기",
      "미로 탐색, 최단 경로 (BFS)",
      "백트래킹, 순열/조합 (DFS)",
      "위상 정렬 (DFS)",
    ],
    relatedProblems: ["백준 1260", "백준 2178", "백준 2667", "프로그래머스 타겟 넘버"],
    content: `## DFS (깊이 우선 탐색)

한 방향으로 끝까지 탐색한 후, 막히면 되돌아가서 다른 경로를 탐색합니다.
**스택** 또는 **재귀**로 구현합니다.

### 특징
- 경로의 특징을 저장해야 할 때 유리
- 백트래킹 문제에 적합
- 순열, 조합 생성에 사용

## BFS (너비 우선 탐색)

시작점에서 가까운 노드부터 차례대로 탐색합니다.
**큐**로 구현합니다.

### 특징
- **최단 거리** 문제에 적합 (가중치가 같을 때)
- 레벨 단위 탐색이 필요할 때
- 최소 비용 문제

## 언제 무엇을 쓸까?

| 상황 | 추천 |
|------|------|
| 최단 거리/최소 비용 | BFS |
| 모든 경로 탐색 | DFS |
| 경로 특징 저장 | DFS |
| 가중치가 다른 최단경로 | 다익스트라 |`,
    codeExamples: [
      {
        language: "python",
        code: `from collections import deque

# DFS (재귀)
def dfs(graph, node, visited):
    visited[node] = True
    print(node, end=' ')

    for neighbor in graph[node]:
        if not visited[neighbor]:
            dfs(graph, neighbor, visited)

# BFS (큐)
def bfs(graph, start):
    visited = set([start])
    queue = deque([start])

    while queue:
        node = queue.popleft()
        print(node, end=' ')

        for neighbor in graph[node]:
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append(neighbor)

# 2D 그리드 BFS (최단 거리)
def bfs_grid(grid, start, end):
    rows, cols = len(grid), len(grid[0])
    queue = deque([(start[0], start[1], 0)])
    visited = {start}

    dr = [-1, 1, 0, 0]
    dc = [0, 0, -1, 1]

    while queue:
        r, c, dist = queue.popleft()

        if (r, c) == end:
            return dist

        for i in range(4):
            nr, nc = r + dr[i], c + dc[i]
            if 0 <= nr < rows and 0 <= nc < cols:
                if (nr, nc) not in visited and grid[nr][nc] != 1:
                    visited.add((nr, nc))
                    queue.append((nr, nc, dist + 1))

    return -1`,
      },
    ],
  },
  {
    id: "dp",
    title: "동적 프로그래밍 (DP)",
    category: "algorithm",
    difficulty: "intermediate",
    description: "복잡한 문제를 작은 하위 문제로 나누어 해결하는 알고리즘 설계 기법",
    timeComplexity: "문제에 따라 다름",
    spaceComplexity: "문제에 따라 다름",
    useCases: [
      "피보나치, 팩토리얼 계산",
      "최장 공통 부분 수열 (LCS)",
      "배낭 문제 (Knapsack)",
      "최단 경로 (플로이드-워셜)",
    ],
    relatedProblems: ["백준 1003", "백준 1149", "백준 12865", "프로그래머스 정수 삼각형"],
    content: `## 동적 프로그래밍이란?

DP는 **큰 문제를 작은 문제로 나누어** 풀고, 작은 문제의 결과를 **저장(메모이제이션)**하여
같은 계산을 반복하지 않는 알고리즘 설계 기법입니다.

## DP를 적용할 수 있는 조건

1. **최적 부분 구조**: 큰 문제의 최적해가 작은 문제의 최적해로 구성됨
2. **중복 부분 문제**: 같은 작은 문제가 여러 번 반복됨

## 접근 방법

### Top-Down (메모이제이션)
- 재귀 + 캐싱
- 큰 문제에서 작은 문제로 내려가면서 해결

### Bottom-Up (타뷸레이션)
- 반복문 사용
- 작은 문제부터 차례로 해결`,
    codeExamples: [
      {
        language: "python",
        code: `# 피보나치 - Top-Down (메모이제이션)
def fib_memo(n, memo={}):
    if n in memo:
        return memo[n]
    if n <= 1:
        return n
    memo[n] = fib_memo(n-1, memo) + fib_memo(n-2, memo)
    return memo[n]

# 피보나치 - Bottom-Up (타뷸레이션)
def fib_tab(n):
    if n <= 1:
        return n
    dp = [0] * (n + 1)
    dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i-1] + dp[i-2]
    return dp[n]

# 0/1 배낭 문제
def knapsack(weights, values, capacity):
    n = len(weights)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        for w in range(capacity + 1):
            if weights[i-1] <= w:
                dp[i][w] = max(dp[i-1][w], dp[i-1][w - weights[i-1]] + values[i-1])
            else:
                dp[i][w] = dp[i-1][w]

    return dp[n][capacity]`,
      },
    ],
  },
  {
    id: "greedy",
    title: "그리디 알고리즘",
    category: "algorithm",
    difficulty: "intermediate",
    description: "매 순간 최선의 선택을 하여 전체 최적해를 구하는 알고리즘",
    timeComplexity: "문제에 따라 다름 (보통 O(n log n))",
    spaceComplexity: "O(1) ~ O(n)",
    useCases: [
      "활동 선택 문제 (회의실 배정)",
      "거스름돈 문제",
      "최소 신장 트리",
    ],
    relatedProblems: ["백준 11047", "백준 1931", "백준 11399", "프로그래머스 체육복"],
    content: `## 그리디 알고리즘이란?

그리디는 **매 순간 가장 좋아 보이는 선택**을 하는 알고리즘입니다.

## 그리디가 적용 가능한 조건

1. **탐욕적 선택 속성**: 현재의 선택이 이후 선택에 영향을 주지 않음
2. **최적 부분 구조**: 전체 문제의 최적해가 부분 문제의 최적해로 구성됨

## 주의사항

- 그리디로 풀리지 않는 문제도 많습니다
- **반례를 찾아보는 것**이 중요합니다`,
    codeExamples: [
      {
        language: "python",
        code: `# 거스름돈 문제
def coin_change_greedy(amount, coins):
    coins.sort(reverse=True)
    count = 0
    for coin in coins:
        count += amount // coin
        amount %= coin
    return count

# 회의실 배정
def meeting_room(meetings):
    meetings.sort(key=lambda x: x[1])
    count = 0
    end_time = 0
    for start, end in meetings:
        if start >= end_time:
            count += 1
            end_time = end
    return count`,
      },
    ],
  },
  // 자료구조
  {
    id: "stack-queue",
    title: "스택 & 큐",
    category: "data-structure",
    difficulty: "beginner",
    description: "데이터를 저장하고 접근하는 기본적인 선형 자료구조",
    timeComplexity: "삽입/삭제: O(1)",
    spaceComplexity: "O(n)",
    useCases: [
      "괄호 매칭, 수식 계산 (스택)",
      "DFS 구현 (스택)",
      "BFS 구현 (큐)",
    ],
    relatedProblems: ["백준 10828", "백준 10845", "백준 9012"],
    content: `## 스택 (Stack)

**LIFO** (Last In First Out) - 나중에 들어온 것이 먼저 나감

### 주요 연산
- **push**: 맨 위에 요소 추가
- **pop**: 맨 위 요소 제거 및 반환
- **peek/top**: 맨 위 요소 확인

## 큐 (Queue)

**FIFO** (First In First Out) - 먼저 들어온 것이 먼저 나감

### 주요 연산
- **enqueue**: 뒤에 요소 추가
- **dequeue**: 앞 요소 제거 및 반환`,
    codeExamples: [
      {
        language: "python",
        code: `from collections import deque

# 스택 (리스트 사용)
stack = []
stack.append(1)  # push
top = stack.pop()  # pop

# 큐 (deque 사용)
queue = deque()
queue.append(1)  # enqueue
front = queue.popleft()  # dequeue

# 괄호 매칭
def is_valid_parentheses(s):
    stack = []
    pairs = {')': '(', ']': '[', '}': '{'}
    for char in s:
        if char in '([{':
            stack.append(char)
        elif char in ')]}':
            if not stack or stack[-1] != pairs[char]:
                return False
            stack.pop()
    return len(stack) == 0`,
      },
    ],
  },
  {
    id: "hash",
    title: "해시 (Hash)",
    category: "data-structure",
    difficulty: "beginner",
    description: "키-값 쌍을 저장하고 O(1) 시간에 조회하는 자료구조",
    timeComplexity: "평균 O(1), 최악 O(n)",
    spaceComplexity: "O(n)",
    useCases: [
      "빠른 검색이 필요할 때",
      "중복 확인",
      "빈도수 세기",
    ],
    relatedProblems: ["백준 1920", "백준 10816", "프로그래머스 완주하지 못한 선수"],
    content: `## 해시란?

해시는 **키(key)**를 **해시 함수**를 통해 특정 인덱스로 변환하여 데이터를 저장합니다.

## Python에서의 해시

- **dict**: 키-값 쌍 저장
- **set**: 값만 저장 (중복 없음)
- **Counter**: 빈도수 세기`,
    codeExamples: [
      {
        language: "python",
        code: `from collections import Counter

# 딕셔너리
hash_map = {}
hash_map['apple'] = 3
print('apple' in hash_map)  # True

# 셋
hash_set = set()
hash_set.add(1)
print(1 in hash_set)  # O(1) 검색

# Counter
counter = Counter("hello")
print(counter.most_common(2))

# Two Sum
def two_sum(nums, target):
    seen = {}
    for i, num in enumerate(nums):
        if target - num in seen:
            return [seen[target - num], i]
        seen[num] = i
    return []`,
      },
    ],
  },
  {
    id: "heap",
    title: "힙 & 우선순위 큐",
    category: "data-structure",
    difficulty: "intermediate",
    description: "최댓값/최솟값을 O(log n) 시간에 추출할 수 있는 자료구조",
    timeComplexity: "삽입/삭제: O(log n)",
    spaceComplexity: "O(n)",
    useCases: [
      "우선순위가 있는 작업 처리",
      "다익스트라 최단 경로",
      "K번째 큰/작은 수 찾기",
    ],
    relatedProblems: ["백준 11279", "백준 1927", "프로그래머스 더 맵게"],
    content: `## 힙이란?

힙은 부모 노드가 자식 노드보다 항상 크거나(최대 힙) 작은(최소 힙) 성질을 가집니다.

## Python heapq

Python의 heapq는 **최소 힙**입니다.
최대 힙이 필요하면 값에 **-1을 곱해서** 사용합니다.`,
    codeExamples: [
      {
        language: "python",
        code: `import heapq

# 최소 힙
min_heap = []
heapq.heappush(min_heap, 3)
heapq.heappush(min_heap, 1)
print(heapq.heappop(min_heap))  # 1

# 최대 힙 (음수 사용)
max_heap = []
heapq.heappush(max_heap, -3)
print(-heapq.heappop(max_heap))  # 3

# K번째 작은 수
def kth_smallest(nums, k):
    heapq.heapify(nums)
    for _ in range(k - 1):
        heapq.heappop(nums)
    return nums[0]`,
      },
    ],
  },
  // 언어 팁
  {
    id: "python-tips",
    title: "Python 코딩테스트 팁",
    category: "language",
    difficulty: "beginner",
    description: "Python으로 코딩테스트를 볼 때 유용한 팁과 자주 쓰는 코드",
    useCases: [],
    relatedProblems: [],
    content: `## 입출력

\`\`\`python
import sys
input = sys.stdin.readline

n = int(input())
arr = list(map(int, input().split()))
\`\`\`

## 주의사항

1. **재귀 제한**: \`sys.setrecursionlimit(10**6)\`
2. **정수 나눗셈**: \`//\` 사용
3. **무한대**: \`float('inf')\``,
    codeExamples: [
      {
        language: "python",
        code: `import sys
from collections import deque, defaultdict, Counter
from itertools import permutations, combinations
import heapq

input = sys.stdin.readline
sys.setrecursionlimit(10**6)

# 입력
n, m = map(int, input().split())
arr = list(map(int, input().split()))

# 방향
dr = [-1, 1, 0, 0]
dc = [0, 0, -1, 1]

# 무한대
INF = float('inf')`,
      },
    ],
  },
  // 추가 알고리즘
  {
    id: "dijkstra",
    title: "다익스트라 (Dijkstra)",
    category: "algorithm",
    difficulty: "intermediate",
    description: "가중치가 있는 그래프에서 최단 경로를 찾는 알고리즘",
    timeComplexity: "O((V + E) log V)",
    spaceComplexity: "O(V)",
    useCases: [
      "가중치가 있는 그래프의 최단 경로",
      "네비게이션 경로 탐색",
    ],
    relatedProblems: ["백준 1753", "백준 1916", "프로그래머스 배달"],
    content: `## 다익스트라 알고리즘이란?

다익스트라는 **가중치가 양수인 그래프**에서 한 정점에서 다른 모든 정점까지의 최단 거리를 구하는 알고리즘입니다.

## 주의사항

- **음수 가중치가 있으면 사용 불가**
- 우선순위 큐(힙)를 사용하면 효율적`,
    codeExamples: [
      {
        language: "python",
        code: `import heapq
from collections import defaultdict

def dijkstra(graph, start, n):
    INF = float('inf')
    dist = [INF] * (n + 1)
    dist[start] = 0
    pq = [(0, start)]

    while pq:
        d, node = heapq.heappop(pq)
        if d > dist[node]:
            continue
        for neighbor, weight in graph[node]:
            new_dist = d + weight
            if new_dist < dist[neighbor]:
                dist[neighbor] = new_dist
                heapq.heappush(pq, (new_dist, neighbor))
    return dist`,
      },
    ],
  },
  {
    id: "union-find",
    title: "유니온 파인드 (Union-Find)",
    category: "data-structure",
    difficulty: "intermediate",
    description: "서로소 집합을 효율적으로 관리하는 자료구조",
    timeComplexity: "거의 O(1)",
    spaceComplexity: "O(N)",
    useCases: [
      "그래프의 연결 요소 찾기",
      "사이클 판별",
      "크루스칼 MST",
    ],
    relatedProblems: ["백준 1717", "백준 1976", "프로그래머스 네트워크"],
    content: `## 유니온 파인드란?

유니온 파인드는 서로소 집합들을 관리하는 자료구조입니다.

## 주요 연산

- **find(x)**: x가 속한 집합의 대표 찾기
- **union(x, y)**: x와 y가 속한 집합 합치기

## 최적화

- **경로 압축**: find 시 모든 노드를 루트에 직접 연결
- **랭크**: 작은 트리를 큰 트리 밑에 붙임`,
    codeExamples: [
      {
        language: "python",
        code: `class UnionFind:
    def __init__(self, n):
        self.parent = list(range(n))
        self.rank = [0] * n

    def find(self, x):
        if self.parent[x] != x:
            self.parent[x] = self.find(self.parent[x])
        return self.parent[x]

    def union(self, x, y):
        px, py = self.find(x), self.find(y)
        if px == py:
            return False
        if self.rank[px] < self.rank[py]:
            px, py = py, px
        self.parent[py] = px
        if self.rank[px] == self.rank[py]:
            self.rank[px] += 1
        return True`,
      },
    ],
  },
  {
    id: "two-pointer",
    title: "투 포인터 (Two Pointer)",
    category: "algorithm",
    difficulty: "beginner",
    description: "두 개의 포인터를 사용하여 배열을 효율적으로 탐색하는 기법",
    timeComplexity: "O(N)",
    spaceComplexity: "O(1)",
    useCases: [
      "정렬된 배열에서 합이 특정 값인 쌍 찾기",
      "부분 배열의 합",
    ],
    relatedProblems: ["백준 2003", "백준 1806", "백준 3273"],
    content: `## 투 포인터란?

투 포인터는 두 개의 포인터를 사용하여 배열을 효율적으로 탐색하는 기법입니다.

## 유형

### 1. 양끝에서 시작
- 정렬된 배열에서 합이 특정 값인 쌍 찾기

### 2. 같은 방향
- 부분 배열의 합`,
    codeExamples: [
      {
        language: "python",
        code: `# 합이 target인 쌍 찾기
def two_sum_sorted(arr, target):
    left, right = 0, len(arr) - 1
    while left < right:
        total = arr[left] + arr[right]
        if total == target:
            return [left, right]
        elif total < target:
            left += 1
        else:
            right -= 1
    return []

# 부분 배열의 합이 S 이상인 최소 길이
def min_subarray_len(arr, s):
    left = total = 0
    min_len = float('inf')
    for right in range(len(arr)):
        total += arr[right]
        while total >= s:
            min_len = min(min_len, right - left + 1)
            total -= arr[left]
            left += 1
    return min_len if min_len != float('inf') else 0`,
      },
    ],
  },
  {
    id: "backtracking",
    title: "백트래킹 (Backtracking)",
    category: "algorithm",
    difficulty: "intermediate",
    description: "가능한 모든 경우를 탐색하되, 유망하지 않은 경로는 가지치기하는 알고리즘",
    timeComplexity: "문제에 따라 다름",
    spaceComplexity: "O(N)",
    useCases: [
      "순열, 조합 생성",
      "N-Queen 문제",
      "스도쿠",
    ],
    relatedProblems: ["백준 15649", "백준 9663", "백준 2580"],
    content: `## 백트래킹이란?

백트래킹은 조건에 맞지 않는 경우 더 이상 진행하지 않고 되돌아가는 알고리즘입니다.

## 기본 템플릿

\`\`\`python
def backtrack(현재상태):
    if 종료조건:
        결과 저장
        return
    for 선택지 in 가능한 선택지들:
        if 유망한지 체크:
            선택
            backtrack(다음상태)
            선택 취소
\`\`\``,
    codeExamples: [
      {
        language: "python",
        code: `# 순열 생성
def permutation(n, m):
    result = []
    used = [False] * (n + 1)
    path = []

    def backtrack():
        if len(path) == m:
            result.append(path[:])
            return
        for i in range(1, n + 1):
            if not used[i]:
                used[i] = True
                path.append(i)
                backtrack()
                path.pop()
                used[i] = False
    backtrack()
    return result

# 조합 생성
def combination(n, m):
    result = []
    path = []
    def backtrack(start):
        if len(path) == m:
            result.append(path[:])
            return
        for i in range(start, n + 1):
            path.append(i)
            backtrack(i + 1)
            path.pop()
    backtrack(1)
    return result`,
      },
    ],
  },
];

export const categoryLabels: Record<Category, { label: string; icon: string; color: string }> = {
  algorithm: { label: "알고리즘", icon: "🧮", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
  "data-structure": { label: "자료구조", icon: "📦", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" },
  language: { label: "언어 팁", icon: "💡", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
};

export const difficultyLabels: Record<string, { label: string; color: string }> = {
  beginner: { label: "기초", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" },
  intermediate: { label: "중급", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" },
  advanced: { label: "고급", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" },
};

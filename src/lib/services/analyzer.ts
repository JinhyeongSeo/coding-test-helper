import type { JudgeResult, AnalysisCategory, AnalysisResult } from "@/types";

interface AnalysisInput {
  code: string;
  results: JudgeResult[];
  problemDescription?: string;
}

export function analyzeFailure(input: AnalysisInput): AnalysisResult {
  const { code, results } = input;

  // 실패한 결과들 분석
  const failedResults = results.filter((r) => r.status !== "PASSED");

  if (failedResults.length === 0) {
    return {
      category: "IMPLEMENTATION",
      summary: "모든 테스트케이스를 통과했습니다!",
      details: "코드가 정상적으로 동작합니다.",
      suggestions: [],
    };
  }

  // 에러 유형 분류
  const hasTimeout = failedResults.some((r) => r.status === "TIMEOUT");
  const hasError = failedResults.some((r) => r.status === "ERROR");
  const hasWrongAnswer = failedResults.some((r) => r.status === "FAILED");

  // 시간 초과
  if (hasTimeout) {
    return analyzeTimeout(code, failedResults);
  }

  // 런타임 에러
  if (hasError) {
    return analyzeRuntimeError(code, failedResults);
  }

  // 오답
  if (hasWrongAnswer) {
    return analyzeWrongAnswer(code, failedResults);
  }

  return {
    category: "IMPLEMENTATION",
    summary: "분석할 수 없는 오류입니다.",
    details: "결과를 확인하고 코드를 검토해주세요.",
    suggestions: ["코드 로직을 다시 확인해보세요"],
  };
}

function analyzeTimeout(code: string, results: JudgeResult[]): AnalysisResult {
  const suggestions: string[] = [];
  const details: string[] = [];

  // 시간복잡도 관련 패턴 감지
  const hasNestedLoops = /for[\s\S]*for|while[\s\S]*while|for[\s\S]*while/.test(code);
  const hasRecursion = /def\s+(\w+)[\s\S]*\1\s*\(|function\s+(\w+)[\s\S]*\2\s*\(/.test(code);

  if (hasNestedLoops) {
    details.push("중첩 반복문이 발견되었습니다. 시간복잡도가 O(n²) 이상일 수 있습니다.");
    suggestions.push("중첩 반복문을 줄일 수 있는지 확인해보세요");
    suggestions.push("해시맵이나 세트를 사용하여 탐색 시간을 O(1)로 줄여보세요");
  }

  if (hasRecursion) {
    details.push("재귀 함수가 발견되었습니다. 메모이제이션이 필요할 수 있습니다.");
    suggestions.push("동적 프로그래밍(DP)으로 변환을 고려해보세요");
    suggestions.push("재귀 깊이가 너무 깊지 않은지 확인해보세요");
  }

  if (!hasNestedLoops && !hasRecursion) {
    details.push("명확한 원인을 찾기 어렵습니다.");
    suggestions.push("입력 데이터 크기에 비해 알고리즘이 효율적인지 확인해보세요");
    suggestions.push("불필요한 연산이 있는지 검토해보세요");
  }

  return {
    category: "TIME_COMPLEXITY",
    summary: "시간 초과가 발생했습니다. 알고리즘 효율성을 개선해야 합니다.",
    details: details.join("\n"),
    suggestions,
    relatedConcepts: ["시간복잡도", "알고리즘 최적화", "자료구조 선택"],
  };
}

function analyzeRuntimeError(code: string, results: JudgeResult[]): AnalysisResult {
  const errorMessages = results
    .filter((r) => r.errorMessage)
    .map((r) => r.errorMessage!)
    .join("\n");

  const suggestions: string[] = [];
  const details: string[] = [];

  // 일반적인 에러 패턴
  if (/IndexError|index out of|ArrayIndexOutOfBounds/i.test(errorMessages)) {
    details.push("배열 인덱스 범위 초과 에러가 발생했습니다.");
    suggestions.push("배열 접근 전에 인덱스 범위를 확인하세요");
    suggestions.push("반복문의 범위 조건을 다시 확인하세요");
    return {
      category: "OFF_BY_ONE",
      summary: "배열 인덱스 에러가 발생했습니다.",
      details: details.join("\n"),
      suggestions,
      relatedConcepts: ["오프바이원 에러", "배열 경계 검사"],
    };
  }

  if (/ZeroDivision|divide by zero|ArithmeticException/i.test(errorMessages)) {
    details.push("0으로 나누기 에러가 발생했습니다.");
    suggestions.push("나눗셈 연산 전에 0이 아닌지 확인하세요");
    return {
      category: "EDGE_CASE",
      summary: "0으로 나누기 에러가 발생했습니다.",
      details: details.join("\n"),
      suggestions,
      relatedConcepts: ["엣지케이스 처리", "입력 검증"],
    };
  }

  if (/TypeError|type.*error|cannot convert/i.test(errorMessages)) {
    details.push("타입 관련 에러가 발생했습니다.");
    suggestions.push("입력 데이터의 타입을 확인하세요");
    suggestions.push("타입 변환이 올바른지 확인하세요");
    return {
      category: "IMPLEMENTATION",
      summary: "타입 에러가 발생했습니다.",
      details: details.join("\n"),
      suggestions,
    };
  }

  if (/MemoryError|OutOfMemory|heap/i.test(errorMessages)) {
    details.push("메모리 초과 에러가 발생했습니다.");
    suggestions.push("불필요한 데이터 저장을 줄이세요");
    suggestions.push("더 효율적인 자료구조를 사용하세요");
    return {
      category: "SPACE_COMPLEXITY",
      summary: "메모리 초과가 발생했습니다.",
      details: details.join("\n"),
      suggestions,
      relatedConcepts: ["공간복잡도", "메모리 최적화"],
    };
  }

  // 기타 에러
  details.push(`런타임 에러: ${errorMessages.substring(0, 200)}`);
  suggestions.push("에러 메시지를 참고하여 코드를 수정하세요");

  return {
    category: "IMPLEMENTATION",
    summary: "런타임 에러가 발생했습니다.",
    details: details.join("\n"),
    suggestions,
  };
}

function analyzeWrongAnswer(code: string, results: JudgeResult[]): AnalysisResult {
  const suggestions: string[] = [];
  const details: string[] = [];

  // 첫 번째 테스트케이스만 실패한 경우 (기본 케이스 문제)
  if (results.length > 0 && results[0].status === "FAILED" && results.slice(1).every(r => r.status === "PASSED")) {
    details.push("첫 번째 테스트케이스에서만 실패했습니다.");
    suggestions.push("기본 예제를 다시 확인해보세요");
    suggestions.push("문제 설명을 다시 읽어보세요");
    return {
      category: "UNDERSTANDING",
      summary: "기본 테스트케이스에서 실패했습니다. 문제를 다시 이해해보세요.",
      details: details.join("\n"),
      suggestions,
      relatedConcepts: ["문제 이해", "요구사항 분석"],
    };
  }

  // 마지막 테스트케이스들에서 실패 (엣지케이스 문제)
  const failedIndices = results.filter(r => r.status === "FAILED").map(r => r.testCaseIndex);
  const totalCases = results.length;

  if (failedIndices.every(i => i >= totalCases - 2)) {
    details.push("후반부 테스트케이스에서 실패했습니다. 엣지케이스 처리가 필요할 수 있습니다.");
    suggestions.push("큰 입력값에 대한 처리를 확인하세요");
    suggestions.push("경계값(0, 음수, 최대값 등)에 대한 처리를 확인하세요");
    return {
      category: "EDGE_CASE",
      summary: "엣지케이스 처리가 부족할 수 있습니다.",
      details: details.join("\n"),
      suggestions,
      relatedConcepts: ["엣지케이스", "경계값 테스트"],
    };
  }

  // 출력 형식 문제 확인
  const failedResult = results.find(r => r.status === "FAILED");
  if (failedResult) {
    const expected = failedResult.expected.trim();
    const actual = (failedResult.actual || "").trim();

    // 내용은 같지만 형식이 다른 경우
    if (expected.replace(/\s+/g, "") === actual.replace(/\s+/g, "")) {
      details.push("출력 내용은 맞지만 형식이 다릅니다.");
      suggestions.push("출력 형식(공백, 줄바꿈)을 확인하세요");
      return {
        category: "IMPLEMENTATION",
        summary: "출력 형식이 잘못되었습니다.",
        details: details.join("\n"),
        suggestions,
      };
    }

    // 숫자가 거의 같은 경우 (오프바이원)
    const expectedNums = expected.match(/-?\d+/g) || [];
    const actualNums = actual.match(/-?\d+/g) || [];

    if (expectedNums.length === actualNums.length && expectedNums.length > 0) {
      const diffs = expectedNums.map((e, i) => Math.abs(parseInt(e) - parseInt(actualNums[i] || "0")));
      if (diffs.some(d => d === 1)) {
        details.push("출력값이 1만큼 차이납니다. 오프바이원 에러일 수 있습니다.");
        suggestions.push("반복문의 범위(< vs <=)를 확인하세요");
        suggestions.push("인덱스가 0부터 시작하는지, 1부터 시작하는지 확인하세요");
        return {
          category: "OFF_BY_ONE",
          summary: "오프바이원 에러가 의심됩니다.",
          details: details.join("\n"),
          suggestions,
          relatedConcepts: ["오프바이원 에러", "인덱스 처리"],
        };
      }
    }
  }

  // 일반적인 오답
  details.push("일부 테스트케이스에서 오답이 발생했습니다.");
  suggestions.push("알고리즘 로직을 다시 검토하세요");
  suggestions.push("모든 조건을 처리하고 있는지 확인하세요");

  return {
    category: "ALGORITHM_CHOICE",
    summary: "알고리즘 로직에 문제가 있을 수 있습니다.",
    details: details.join("\n"),
    suggestions,
    relatedConcepts: ["알고리즘 설계", "로직 검증"],
  };
}

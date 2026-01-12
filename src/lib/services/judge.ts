import { executeCode } from "./codeRunner";
import type { Language, JudgeResult, ResultStatus } from "@/types";

interface TestCase {
  id: string;
  input: string;
  output: string;
}

export async function judgeSubmission(
  code: string,
  language: Language,
  testCases: TestCase[],
  timeout: number = 10000
): Promise<JudgeResult[]> {
  const results: JudgeResult[] = [];

  for (let i = 0; i < testCases.length; i++) {
    const testCase = testCases[i];
    const result = await judgeTestCase(code, language, testCase, i, timeout);
    results.push(result);
  }

  return results;
}

async function judgeTestCase(
  code: string,
  language: Language,
  testCase: TestCase,
  index: number,
  timeout: number
): Promise<JudgeResult> {
  try {
    const execResult = await executeCode(code, language, testCase.input, timeout);

    // 에러 발생
    if (execResult.error) {
      return {
        testCaseIndex: index,
        status: execResult.error.includes("시그널") || execResult.error.includes("timeout")
          ? "TIMEOUT"
          : "ERROR",
        expected: testCase.output,
        actual: execResult.stdout,
        runtime: execResult.runtime,
        errorMessage: execResult.error || execResult.stderr,
      };
    }

    // stderr에 에러가 있으면
    if (execResult.stderr && execResult.exitCode !== 0) {
      return {
        testCaseIndex: index,
        status: "ERROR",
        expected: testCase.output,
        actual: execResult.stdout,
        runtime: execResult.runtime,
        errorMessage: execResult.stderr,
      };
    }

    // 출력 비교
    const actualOutput = normalizeOutput(execResult.stdout);
    const expectedOutput = normalizeOutput(testCase.output);

    const status: ResultStatus = actualOutput === expectedOutput ? "PASSED" : "FAILED";

    return {
      testCaseIndex: index,
      status,
      expected: testCase.output,
      actual: execResult.stdout,
      runtime: execResult.runtime,
    };
  } catch (error) {
    return {
      testCaseIndex: index,
      status: "ERROR",
      expected: testCase.output,
      actual: "",
      errorMessage: error instanceof Error ? error.message : "알 수 없는 오류",
    };
  }
}

function normalizeOutput(output: string): string {
  return output
    .trim()
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");
}

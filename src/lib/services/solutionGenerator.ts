import Anthropic from "@anthropic-ai/sdk";
import type { Problem, TestCase } from "@prisma/client";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface GeneratedSolution {
  approach: string;
  algorithm: string;
  timeComplexity: string;
  spaceComplexity: string;
  hints: string;
  explanation: string;
  sampleCode: string;
  language: "PYTHON";
}

export async function generateSolution(
  problem: Problem & { testCases: TestCase[] }
): Promise<GeneratedSolution> {
  const prompt = buildPrompt(problem);

  const response = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 4096,
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  const content = response.content[0];
  if (content.type !== "text") {
    throw new Error("Unexpected response type");
  }

  return parseSolutionResponse(content.text);
}

function buildPrompt(problem: Problem & { testCases: TestCase[] }): string {
  const testCasesText = problem.testCases
    .map((tc, i) => `예제 ${i + 1}:\n입력: ${tc.input}\n출력: ${tc.output}`)
    .join("\n\n");

  return `당신은 코딩 테스트 문제 해설을 작성하는 전문가입니다.
다음 문제에 대한 해설을 작성해주세요.

## 문제
제목: ${problem.title}

설명:
${problem.description}

${problem.inputDesc ? `입력 설명:\n${problem.inputDesc}\n` : ""}
${problem.outputDesc ? `출력 설명:\n${problem.outputDesc}\n` : ""}
${problem.constraints ? `제한사항:\n${problem.constraints}\n` : ""}

${testCasesText}

## 요청사항
다음 형식으로 해설을 작성해주세요. 각 섹션은 정확히 아래 형식을 따라주세요:

[APPROACH]
문제 접근법을 2-3개의 키워드로 설명 (예: 투 포인터, 그리디)
[/APPROACH]

[ALGORITHM]
사용해야 할 알고리즘이나 자료구조 설명
[/ALGORITHM]

[TIME_COMPLEXITY]
시간복잡도 (예: O(n), O(n log n))
[/TIME_COMPLEXITY]

[SPACE_COMPLEXITY]
공간복잡도 (예: O(1), O(n))
[/SPACE_COMPLEXITY]

[HINTS]
단계별 힌트를 --- 로 구분하여 3-4개 작성
각 힌트는 점진적으로 더 구체적인 정보를 제공
[/HINTS]

[EXPLANATION]
문제 풀이에 대한 상세한 설명
- 왜 이 접근법을 사용하는지
- 알고리즘의 동작 원리
- 주의해야 할 엣지케이스
[/EXPLANATION]

[CODE]
Python으로 작성된 정답 코드
코드에 주석을 달아 각 부분이 무엇을 하는지 설명
[/CODE]

중요: 모든 섹션을 빠짐없이 작성해주세요.`;
}

function parseSolutionResponse(text: string): GeneratedSolution {
  const extract = (tag: string): string => {
    const regex = new RegExp(`\\[${tag}\\]([\\s\\S]*?)\\[\\/${tag}\\]`, "i");
    const match = text.match(regex);
    return match ? match[1].trim() : "";
  };

  return {
    approach: extract("APPROACH") || "문제 분석 필요",
    algorithm: extract("ALGORITHM") || "",
    timeComplexity: extract("TIME_COMPLEXITY") || "",
    spaceComplexity: extract("SPACE_COMPLEXITY") || "",
    hints: extract("HINTS") || "힌트를 확인해보세요",
    explanation: extract("EXPLANATION") || "해설을 확인해보세요",
    sampleCode: extract("CODE") || "",
    language: "PYTHON",
  };
}

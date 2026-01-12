import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // 실패한 제출과 분석 정보 가져오기
    const failedSubmissions = await prisma.submission.findMany({
      where: {
        status: { not: "ACCEPTED" },
      },
      include: {
        problem: {
          include: {
            testCases: true,
          },
        },
        analysis: true,
        results: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const wrongAnswers = failedSubmissions.map((submission) => {
      const failedTests = submission.results.filter(
        (r) => r.status !== "PASSED"
      );

      // testCaseId로 테스트케이스 찾기
      const testCaseMap = new Map(
        submission.problem.testCases.map((tc) => [tc.id, tc])
      );

      return {
        id: submission.id,
        problemId: submission.problemId,
        problemTitle: submission.problem.title,
        code: submission.code,
        language: submission.language,
        status: submission.status,
        createdAt: submission.createdAt,
        analysis: submission.analysis
          ? {
              category: submission.analysis.category,
              summary: submission.analysis.summary,
              details: submission.analysis.details,
              suggestions: submission.analysis.suggestions,
            }
          : null,
        failedTests: failedTests.map((test) => {
          const testCase = testCaseMap.get(test.testCaseId);
          return {
            input: testCase?.input || "",
            expected: testCase?.output || "",
            actual: test.actualOutput || "",
            status: test.status,
            errorMessage: test.errorMessage,
          };
        }),
      };
    });

    return NextResponse.json({
      success: true,
      data: wrongAnswers,
    });
  } catch (error) {
    console.error("Error fetching wrong answers:", error);
    return NextResponse.json(
      { success: false, error: "오답 노트를 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

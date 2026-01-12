import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { judgeSubmission } from "@/lib/services/judge";
import { analyzeFailure } from "@/lib/services/analyzer";
import { z } from "zod";
import { Language, SubmissionStatus } from "@prisma/client";

const submitSchema = z.object({
  problemId: z.string().min(1),
  code: z.string().min(1, "코드를 입력해주세요."),
  language: z.nativeEnum(Language),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = submitSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { problemId, code, language } = validation.data;

    // 문제와 테스트케이스 조회
    const problem = await prisma.problem.findUnique({
      where: { id: problemId },
      include: { testCases: true },
    });

    if (!problem) {
      return NextResponse.json(
        { success: false, error: "문제를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    // 제출 기록 생성 (PENDING 상태로)
    const submission = await prisma.submission.create({
      data: {
        problemId,
        code,
        language,
        status: "PENDING",
      },
    });

    // 채점 실행
    const judgeResults = await judgeSubmission(code, language, problem.testCases);

    // 최종 상태 결정
    const hasTimeout = judgeResults.some((r) => r.status === "TIMEOUT");
    const hasError = judgeResults.some((r) => r.status === "ERROR");
    const hasFailed = judgeResults.some((r) => r.status === "FAILED");
    const allPassed = judgeResults.every((r) => r.status === "PASSED");

    let finalStatus: SubmissionStatus = "ACCEPTED";
    if (hasTimeout) finalStatus = "TIME_LIMIT";
    else if (hasError) finalStatus = "RUNTIME_ERROR";
    else if (hasFailed) finalStatus = "WRONG_ANSWER";

    // 테스트 결과 저장
    await prisma.testResult.createMany({
      data: judgeResults.map((result, index) => ({
        submissionId: submission.id,
        testCaseId: problem.testCases[index].id,
        status: result.status,
        actualOutput: result.actual || null,
        runtime: result.runtime || null,
        errorMessage: result.errorMessage || null,
      })),
    });

    // 제출 상태 업데이트
    const totalRuntime = judgeResults.reduce((sum, r) => sum + (r.runtime || 0), 0);
    await prisma.submission.update({
      where: { id: submission.id },
      data: {
        status: finalStatus,
        runtime: Math.round(totalRuntime / judgeResults.length),
      },
    });

    // 오답인 경우 분석 수행
    let analysis = null;
    if (!allPassed) {
      const analysisResult = analyzeFailure({
        code,
        results: judgeResults,
        problemDescription: problem.description,
      });

      // 분석 결과 저장
      const savedAnalysis = await prisma.analysis.create({
        data: {
          submissionId: submission.id,
          category: analysisResult.category,
          summary: analysisResult.summary,
          details: analysisResult.details,
          suggestions: analysisResult.suggestions.join("\n"),
          relatedConcepts: analysisResult.relatedConcepts?.join(",") || null,
        },
      });

      analysis = savedAnalysis;
    }

    return NextResponse.json({
      success: true,
      data: {
        submissionId: submission.id,
        status: finalStatus,
        results: judgeResults,
        analysis,
      },
    });
  } catch (error) {
    console.error("Error submitting code:", error);
    return NextResponse.json(
      { success: false, error: "제출 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}

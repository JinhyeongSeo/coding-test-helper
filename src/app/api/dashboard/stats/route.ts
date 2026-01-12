import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    // 문제 수
    const totalProblems = await prisma.problem.count();

    // 제출 통계
    const submissions = await prisma.submission.groupBy({
      by: ["status"],
      _count: true,
    });

    const totalSubmissions = submissions.reduce((sum, s) => sum + s._count, 0);
    const acceptedCount = submissions.find((s) => s.status === "ACCEPTED")?._count || 0;
    const wrongAnswerCount = submissions.find((s) => s.status === "WRONG_ANSWER")?._count || 0;
    const timeoutCount = submissions.find((s) => s.status === "TIME_LIMIT")?._count || 0;
    const errorCount =
      (submissions.find((s) => s.status === "RUNTIME_ERROR")?._count || 0) +
      (submissions.find((s) => s.status === "COMPILE_ERROR")?._count || 0);

    // 카테고리별 오답 분석 통계
    const analyses = await prisma.analysis.groupBy({
      by: ["category"],
      _count: true,
    });

    const categoryStats: Record<string, number> = {};
    analyses.forEach((a) => {
      categoryStats[a.category] = a._count;
    });

    return NextResponse.json({
      success: true,
      data: {
        totalProblems,
        totalSubmissions,
        acceptedCount,
        wrongAnswerCount,
        timeoutCount,
        errorCount,
        categoryStats,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return NextResponse.json(
      { success: false, error: "통계를 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

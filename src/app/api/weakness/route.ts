import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

interface WeaknessData {
  category: string;
  label: string;
  failCount: number;
  totalCount: number;
  failRate: number;
  recentProblems: {
    id: string;
    title: string;
    failedAt: Date;
  }[];
}

const CATEGORY_LABELS: Record<string, string> = {
  TIME_COMPLEXITY: "시간 복잡도",
  SPACE_COMPLEXITY: "공간 복잡도",
  EDGE_CASE: "엣지 케이스",
  OFF_BY_ONE: "Off-by-One 오류",
  ALGORITHM_CHOICE: "알고리즘 선택",
  DATA_STRUCTURE: "자료구조",
  UNDERSTANDING: "문제 이해",
  IMPLEMENTATION: "구현 오류",
  RUNTIME_ERROR: "런타임 에러",
  WRONG_ANSWER: "오답",
};

export async function GET() {
  try {
    // 모든 분석 데이터 가져오기
    const analyses = await prisma.analysis.findMany({
      include: {
        submission: {
          include: {
            problem: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // 카테고리별 집계
    const categoryStats: Record<string, {
      failCount: number;
      problems: Map<string, { id: string; title: string; failedAt: Date }>;
    }> = {};

    // 전체 제출 수 가져오기
    const totalSubmissions = await prisma.submission.count();
    const failedSubmissions = await prisma.submission.count({
      where: {
        status: { not: "ACCEPTED" },
      },
    });

    analyses.forEach((analysis) => {
      const category = analysis.category;

      if (!categoryStats[category]) {
        categoryStats[category] = {
          failCount: 0,
          problems: new Map(),
        };
      }

      categoryStats[category].failCount++;

      const problemId = analysis.submission.problemId;
      if (!categoryStats[category].problems.has(problemId)) {
        categoryStats[category].problems.set(problemId, {
          id: problemId,
          title: analysis.submission.problem.title,
          failedAt: analysis.createdAt,
        });
      }
    });

    // 결과 변환
    const weaknesses: WeaknessData[] = Object.entries(categoryStats)
      .map(([category, stats]) => ({
        category,
        label: CATEGORY_LABELS[category] || category,
        failCount: stats.failCount,
        totalCount: failedSubmissions,
        failRate: failedSubmissions > 0 ? (stats.failCount / failedSubmissions) * 100 : 0,
        recentProblems: Array.from(stats.problems.values())
          .sort((a, b) => b.failedAt.getTime() - a.failedAt.getTime())
          .slice(0, 3),
      }))
      .sort((a, b) => b.failCount - a.failCount);

    // 알고리즘/자료구조별 약점 (문제 카테고리 기반)
    const problemCategories = await prisma.problem.findMany({
      where: {
        category: { not: null },
      },
      include: {
        submissions: {
          where: {
            status: { not: "ACCEPTED" },
          },
        },
      },
    });

    const algorithmWeakness: Record<string, { fail: number; total: number }> = {};

    for (const problem of problemCategories) {
      if (problem.category) {
        const categories = problem.category.split(",").map((c) => c.trim());
        for (const cat of categories) {
          if (!algorithmWeakness[cat]) {
            algorithmWeakness[cat] = { fail: 0, total: 0 };
          }
          algorithmWeakness[cat].fail += problem.submissions.length;
          algorithmWeakness[cat].total += await prisma.submission.count({
            where: { problemId: problem.id },
          });
        }
      }
    }

    const algorithmStats = Object.entries(algorithmWeakness)
      .filter(([, stats]) => stats.total > 0)
      .map(([algorithm, stats]) => ({
        algorithm,
        failCount: stats.fail,
        totalCount: stats.total,
        failRate: (stats.fail / stats.total) * 100,
      }))
      .sort((a, b) => b.failRate - a.failRate)
      .slice(0, 5);

    // 추천 학습 주제
    const recommendations = weaknesses.slice(0, 3).map((w) => {
      const tips: Record<string, string> = {
        TIME_COMPLEXITY: "시간 복잡도 분석과 Big-O 표기법을 복습하세요. 중첩 반복문을 줄이는 방법을 연습해보세요.",
        SPACE_COMPLEXITY: "메모리 사용량을 줄이는 기법을 학습하세요. 불필요한 배열 복사를 피하세요.",
        EDGE_CASE: "입력의 경계값(0, 1, 최대값)을 항상 테스트하세요.",
        OFF_BY_ONE: "반복문의 범위와 인덱스를 꼼꼼히 확인하세요. 0-indexed vs 1-indexed 주의!",
        ALGORITHM_CHOICE: "문제 유형별 적합한 알고리즘을 정리해보세요.",
        DATA_STRUCTURE: "각 자료구조의 시간 복잡도를 비교해보세요.",
        UNDERSTANDING: "문제를 천천히 읽고 예제를 손으로 풀어보세요.",
        IMPLEMENTATION: "의사코드를 먼저 작성한 후 구현해보세요.",
      };
      return {
        category: w.label,
        tip: tips[w.category] || "관련 문제를 더 풀어보세요.",
      };
    });

    return NextResponse.json({
      success: true,
      data: {
        summary: {
          totalSubmissions,
          failedSubmissions,
          successRate: totalSubmissions > 0
            ? ((totalSubmissions - failedSubmissions) / totalSubmissions) * 100
            : 0,
        },
        weaknesses,
        algorithmStats,
        recommendations,
      },
    });
  } catch (error) {
    console.error("Error fetching weakness data:", error);
    return NextResponse.json(
      { success: false, error: "약점 분석을 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

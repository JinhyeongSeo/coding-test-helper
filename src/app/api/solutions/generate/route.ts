import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateSolution } from "@/lib/services/solutionGenerator";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { problemId } = body;

    if (!problemId) {
      return NextResponse.json(
        { success: false, error: "problemId가 필요합니다." },
        { status: 400 }
      );
    }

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

    // 이미 해설이 있는지 확인
    const existingSolution = await prisma.solution.findFirst({
      where: { problemId },
    });

    if (existingSolution) {
      return NextResponse.json(
        { success: false, error: "이미 해설이 존재합니다." },
        { status: 400 }
      );
    }

    // Claude API로 해설 생성
    const generated = await generateSolution(problem);

    // 데이터베이스에 저장
    const solution = await prisma.solution.create({
      data: {
        problemId,
        approach: generated.approach,
        algorithm: generated.algorithm || null,
        timeComplexity: generated.timeComplexity || null,
        spaceComplexity: generated.spaceComplexity || null,
        hints: generated.hints,
        explanation: generated.explanation,
        sampleCode: generated.sampleCode || null,
        language: generated.language,
      },
    });

    return NextResponse.json({ success: true, data: solution }, { status: 201 });
  } catch (error) {
    console.error("Error generating solution:", error);
    return NextResponse.json(
      { success: false, error: "해설 생성에 실패했습니다." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { z } from "zod";
import { Language } from "@prisma/client";

// 해설 조회
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const problemId = searchParams.get("problemId");

  if (!problemId) {
    return NextResponse.json(
      { success: false, error: "problemId가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    const solutions = await prisma.solution.findMany({
      where: { problemId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: solutions });
  } catch (error) {
    console.error("Error fetching solutions:", error);
    return NextResponse.json(
      { success: false, error: "해설을 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

// 해설 생성
const createSolutionSchema = z.object({
  problemId: z.string().min(1),
  approach: z.string().min(1, "접근법을 입력해주세요."),
  algorithm: z.string().optional(),
  timeComplexity: z.string().optional(),
  spaceComplexity: z.string().optional(),
  hints: z.string().min(1, "힌트를 입력해주세요."),
  explanation: z.string().min(1, "해설을 입력해주세요."),
  sampleCode: z.string().optional(),
  language: z.nativeEnum(Language).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createSolutionSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const data = validation.data;

    // 문제 존재 확인
    const problem = await prisma.problem.findUnique({
      where: { id: data.problemId },
    });

    if (!problem) {
      return NextResponse.json(
        { success: false, error: "문제를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    const solution = await prisma.solution.create({
      data: {
        problemId: data.problemId,
        approach: data.approach,
        algorithm: data.algorithm || null,
        timeComplexity: data.timeComplexity || null,
        spaceComplexity: data.spaceComplexity || null,
        hints: data.hints,
        explanation: data.explanation,
        sampleCode: data.sampleCode || null,
        language: data.language || null,
      },
    });

    return NextResponse.json({ success: true, data: solution }, { status: 201 });
  } catch (error) {
    console.error("Error creating solution:", error);
    return NextResponse.json(
      { success: false, error: "해설 저장에 실패했습니다." },
      { status: 500 }
    );
  }
}

// 해설 삭제 (problemId로 모든 해설 삭제)
export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const problemId = searchParams.get("problemId");

  if (!problemId) {
    return NextResponse.json(
      { success: false, error: "problemId가 필요합니다." },
      { status: 400 }
    );
  }

  try {
    await prisma.solution.deleteMany({
      where: { problemId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting solutions:", error);
    return NextResponse.json(
      { success: false, error: "해설 삭제에 실패했습니다." },
      { status: 500 }
    );
  }
}

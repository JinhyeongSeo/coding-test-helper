import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { scrapeProblem, type ScrapedProblem } from "@/lib/scraper";
import { detectSource } from "@/lib/scraper/types";
import { z } from "zod";

// 문제 목록 조회
export async function GET() {
  try {
    const problems = await prisma.problem.findMany({
      include: {
        testCases: true,
        _count: {
          select: { submissions: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: problems });
  } catch (error) {
    console.error("Error fetching problems:", error);
    return NextResponse.json(
      { success: false, error: "문제 목록을 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

// URL로 문제 스크래핑 후 저장
const createProblemSchema = z.object({
  url: z.string().url("유효한 URL을 입력해주세요."),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = createProblemSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { url } = validation.data;
    const source = detectSource(url);

    if (!source) {
      return NextResponse.json(
        { success: false, error: "지원하지 않는 사이트입니다." },
        { status: 400 }
      );
    }

    // 이미 등록된 문제인지 확인
    const existingProblem = await prisma.problem.findFirst({
      where: { sourceUrl: url },
    });

    if (existingProblem) {
      return NextResponse.json(
        { success: false, error: "이미 등록된 문제입니다.", problemId: existingProblem.id },
        { status: 409 }
      );
    }

    // 스크래핑 실행
    const result = await scrapeProblem(url);

    if (!result.success || !result.data) {
      return NextResponse.json(
        { success: false, error: result.error || "스크래핑에 실패했습니다." },
        { status: 400 }
      );
    }

    const scraped: ScrapedProblem = result.data;

    // DB에 저장
    const problem = await prisma.problem.create({
      data: {
        title: scraped.title,
        description: scraped.description,
        source,
        sourceUrl: url,
        difficulty: scraped.difficulty || null,
        category: scraped.category || null,
        inputDesc: scraped.inputDesc || null,
        outputDesc: scraped.outputDesc || null,
        constraints: scraped.constraints || null,
        testCases: {
          create: scraped.testCases.map((tc) => ({
            input: tc.input,
            output: tc.output,
            isHidden: false,
          })),
        },
      },
      include: {
        testCases: true,
      },
    });

    return NextResponse.json({ success: true, data: problem }, { status: 201 });
  } catch (error) {
    console.error("Error creating problem:", error);
    return NextResponse.json(
      { success: false, error: "문제 저장에 실패했습니다." },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

// 특정 문제 조회
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const problem = await prisma.problem.findUnique({
      where: { id },
      include: {
        testCases: {
          where: { isHidden: false },
        },
        submissions: {
          orderBy: { createdAt: "desc" },
          take: 10,
          include: {
            results: true,
            analysis: true,
          },
        },
        solutions: true,
      },
    });

    if (!problem) {
      return NextResponse.json(
        { success: false, error: "문제를 찾을 수 없습니다." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data: problem });
  } catch (error) {
    console.error("Error fetching problem:", error);
    return NextResponse.json(
      { success: false, error: "문제를 불러오는데 실패했습니다." },
      { status: 500 }
    );
  }
}

// 문제 삭제
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.problem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting problem:", error);
    return NextResponse.json(
      { success: false, error: "문제 삭제에 실패했습니다." },
      { status: 500 }
    );
  }
}

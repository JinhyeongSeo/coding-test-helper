import { NextRequest, NextResponse } from "next/server";
import { executeCode } from "@/lib/services/codeRunner";
import { z } from "zod";
import { Language } from "@prisma/client";

const runCodeSchema = z.object({
  code: z.string().min(1, "코드를 입력해주세요."),
  language: z.nativeEnum(Language),
  input: z.string().default(""),
  timeout: z.number().min(1000).max(30000).default(10000),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validation = runCodeSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0].message },
        { status: 400 }
      );
    }

    const { code, language, input, timeout } = validation.data;

    const result = await executeCode(code, language, input, timeout);

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error("Error running code:", error);
    return NextResponse.json(
      { success: false, error: "코드 실행에 실패했습니다." },
      { status: 500 }
    );
  }
}

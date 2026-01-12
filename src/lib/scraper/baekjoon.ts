import * as cheerio from "cheerio";
import type { ScrapedProblem, ScraperResult } from "./types";

export async function scrapeBaekjoon(url: string): Promise<ScraperResult> {
  try {
    // URL에서 문제 번호 추출
    const problemId = extractProblemId(url);
    if (!problemId) {
      return { success: false, error: "유효하지 않은 백준 URL입니다." };
    }

    const problemUrl = `https://www.acmicpc.net/problem/${problemId}`;

    const response = await fetch(problemUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
        "Accept-Language": "ko-KR,ko;q=0.9,en-US;q=0.8,en;q=0.7",
      },
    });

    if (!response.ok) {
      return { success: false, error: `HTTP Error: ${response.status}` };
    }

    const html = await response.text();
    const $ = cheerio.load(html);

    // 제목 추출
    const title = $("#problem_title").text().trim();
    if (!title) {
      return { success: false, error: "문제 제목을 찾을 수 없습니다." };
    }

    // 문제 설명 추출
    const description = $("#problem_description").html()?.trim() || "";

    // 입력 설명
    const inputDesc = $("#problem_input").html()?.trim() || "";

    // 출력 설명
    const outputDesc = $("#problem_output").html()?.trim() || "";

    // 제한 사항
    const constraints = extractConstraints($);

    // 난이도 (solved.ac 티어)
    const difficulty = extractDifficulty($);

    // 테스트케이스 추출
    const testCases = extractTestCases($);

    const problem: ScrapedProblem = {
      title: `[백준 ${problemId}] ${title}`,
      description: cleanHtml(description),
      inputDesc: cleanHtml(inputDesc),
      outputDesc: cleanHtml(outputDesc),
      constraints,
      difficulty,
      testCases,
    };

    return { success: true, data: problem };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "스크래핑 중 오류가 발생했습니다.",
    };
  }
}

function extractProblemId(url: string): string | null {
  // https://www.acmicpc.net/problem/1000
  // https://boj.kr/1000
  const patterns = [
    /acmicpc\.net\/problem\/(\d+)/,
    /boj\.kr\/(\d+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match) return match[1];
  }

  return null;
}

function extractConstraints($: cheerio.CheerioAPI): string {
  const limits: string[] = [];

  // 시간 제한
  const timeLimit = $("#problem-info tbody tr td").first().text().trim();
  if (timeLimit) {
    limits.push(`시간 제한: ${timeLimit}`);
  }

  // 메모리 제한
  const memoryLimit = $("#problem-info tbody tr td").eq(1).text().trim();
  if (memoryLimit) {
    limits.push(`메모리 제한: ${memoryLimit}`);
  }

  // 제한 섹션
  const limitSection = $("#problem_limit").text().trim();
  if (limitSection) {
    limits.push(limitSection);
  }

  return limits.join("\n");
}

function extractDifficulty($: cheerio.CheerioAPI): string {
  // solved.ac 티어 이미지에서 추출 시도
  const tierImg = $(".solvedac-tier");
  if (tierImg.length > 0) {
    const alt = tierImg.attr("alt") || "";
    return alt;
  }
  return "";
}

function extractTestCases($: cheerio.CheerioAPI): { input: string; output: string }[] {
  const testCases: { input: string; output: string }[] = [];

  // 예제 입력/출력 쌍 찾기
  let i = 1;
  while (true) {
    const inputEl = $(`#sample-input-${i}`);
    const outputEl = $(`#sample-output-${i}`);

    if (inputEl.length === 0 || outputEl.length === 0) break;

    testCases.push({
      input: inputEl.text().trim(),
      output: outputEl.text().trim(),
    });

    i++;
  }

  return testCases;
}

function cleanHtml(html: string): string {
  // 기본적인 HTML 태그 제거 및 텍스트 정리
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

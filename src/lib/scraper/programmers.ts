import * as cheerio from "cheerio";
import type { ScrapedProblem, ScraperResult } from "./types";

export async function scrapeProgrammers(url: string): Promise<ScraperResult> {
  try {
    // URL에서 문제 ID 추출
    const problemId = extractProblemId(url);
    if (!problemId) {
      return { success: false, error: "유효하지 않은 프로그래머스 URL입니다." };
    }

    // 프로그래머스는 동적 페이지라서 직접 스크래핑이 어려움
    // API 엔드포인트 또는 정적 페이지 시도
    const problemUrl = `https://school.programmers.co.kr/learn/courses/30/lessons/${problemId}`;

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

    // 제목 추출 (여러 셀렉터 시도)
    let title = $("h2.challenge-title").text().trim();
    if (!title) {
      title = $(".lesson-content h2").first().text().trim();
    }
    if (!title) {
      title = $("title").text().replace(" | 프로그래머스 스쿨", "").trim();
    }

    if (!title) {
      return { success: false, error: "문제 제목을 찾을 수 없습니다." };
    }

    // 문제 설명 추출 (프로그래머스는 JS 렌더링 필요한 경우 많음)
    let description = $(".markdown").first().html() || "";
    if (!description) {
      description = $(".guide-section").html() || "";
    }

    // 난이도 추출
    const difficulty = extractDifficulty($);

    // 테스트케이스 추출 (테이블에서)
    const testCases = extractTestCases($);

    // 제한 사항
    const constraints = extractConstraints($);

    const problem: ScrapedProblem = {
      title: `[프로그래머스] ${title}`,
      description: cleanHtml(description),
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
  // https://school.programmers.co.kr/learn/courses/30/lessons/12345
  // https://programmers.co.kr/learn/courses/30/lessons/12345
  const match = url.match(/lessons\/(\d+)/);
  return match ? match[1] : null;
}

function extractDifficulty($: cheerio.CheerioAPI): string {
  // 레벨 정보 추출
  const levelText = $(".level-badge").text().trim();
  if (levelText) return levelText;

  const levelSpan = $("span:contains('Level')").text().trim();
  if (levelSpan) return levelSpan;

  return "";
}

function extractTestCases($: cheerio.CheerioAPI): { input: string; output: string }[] {
  const testCases: { input: string; output: string }[] = [];

  // 입출력 예 테이블에서 추출
  const tables = $("table");

  tables.each((_, table) => {
    const headers = $(table).find("th");
    const isIOTable = headers.toArray().some((h) => {
      const text = $(h).text().toLowerCase();
      return text.includes("입력") || text.includes("input") || text.includes("return");
    });

    if (!isIOTable) return;

    const rows = $(table).find("tbody tr");
    rows.each((_, row) => {
      const cells = $(row).find("td");
      if (cells.length >= 2) {
        // 마지막 셀이 결과(return)라고 가정
        const output = $(cells[cells.length - 1]).text().trim();
        const inputs: string[] = [];

        for (let i = 0; i < cells.length - 1; i++) {
          inputs.push($(cells[i]).text().trim());
        }

        if (inputs.length > 0 && output) {
          testCases.push({
            input: inputs.join("\n"),
            output,
          });
        }
      }
    });
  });

  return testCases;
}

function extractConstraints($: cheerio.CheerioAPI): string {
  const constraints: string[] = [];

  // "제한사항" 또는 "제한 조건" 섹션 찾기
  $("h5, h4, h3").each((_, heading) => {
    const text = $(heading).text();
    if (text.includes("제한") || text.includes("조건")) {
      const nextUl = $(heading).next("ul");
      if (nextUl.length > 0) {
        nextUl.find("li").each((_, li) => {
          constraints.push("• " + $(li).text().trim());
        });
      }
    }
  });

  return constraints.join("\n");
}

function cleanHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

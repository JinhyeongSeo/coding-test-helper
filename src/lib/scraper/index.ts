import { scrapeBaekjoon } from "./baekjoon";
import { scrapeProgrammers } from "./programmers";
import { detectSource, type ScraperResult } from "./types";

export { type ScrapedProblem, type ScraperResult, type ProblemSource } from "./types";

export async function scrapeProblem(url: string): Promise<ScraperResult> {
  const source = detectSource(url);

  if (!source) {
    return {
      success: false,
      error: "지원하지 않는 사이트입니다. 프로그래머스 또는 백준 URL을 입력해주세요.",
    };
  }

  switch (source) {
    case "PROGRAMMERS":
      return scrapeProgrammers(url);
    case "BAEKJOON":
      return scrapeBaekjoon(url);
    default:
      return { success: false, error: "알 수 없는 오류가 발생했습니다." };
  }
}

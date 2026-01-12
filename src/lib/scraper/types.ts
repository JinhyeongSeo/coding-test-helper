export interface ScrapedProblem {
  title: string;
  description: string;
  inputDesc?: string;
  outputDesc?: string;
  constraints?: string;
  difficulty?: string;
  category?: string;
  testCases: {
    input: string;
    output: string;
  }[];
}

export interface ScraperResult {
  success: boolean;
  data?: ScrapedProblem;
  error?: string;
}

export type ProblemSource = "PROGRAMMERS" | "BAEKJOON";

export function detectSource(url: string): ProblemSource | null {
  if (url.includes("programmers.co.kr")) return "PROGRAMMERS";
  if (url.includes("acmicpc.net") || url.includes("boj.kr")) return "BAEKJOON";
  return null;
}

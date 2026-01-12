"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import type { Problem, TestCase } from "@prisma/client";

type ProblemWithCount = Problem & {
  testCases: TestCase[];
  _count: { submissions: number };
};

type FilterType = "all" | "easy" | "medium" | "hard" | "unknown";

export default function ProblemsPage() {
  const [problems, setProblems] = useState<ProblemWithCount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      const response = await fetch("/api/problems");
      const result = await response.json();

      if (result.success) {
        setProblems(result.data);
      } else {
        setError(result.error);
      }
    } catch {
      setError("문제 목록을 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const getSourceBadge = (source: string) => {
    const badges: Record<string, { bg: string; text: string; label: string }> = {
      PROGRAMMERS: {
        bg: "bg-purple-100 dark:bg-purple-900/30",
        text: "text-purple-700 dark:text-purple-300",
        label: "프로그래머스",
      },
      BAEKJOON: {
        bg: "bg-blue-100 dark:bg-blue-900/30",
        text: "text-blue-700 dark:text-blue-300",
        label: "백준",
      },
      MANUAL: {
        bg: "bg-gray-100 dark:bg-gray-700",
        text: "text-gray-700 dark:text-gray-300",
        label: "직접 입력",
      },
    };

    const badge = badges[source] || badges.MANUAL;
    return (
      <span className={`px-2 py-1 text-xs font-medium rounded ${badge.bg} ${badge.text}`}>
        {badge.label}
      </span>
    );
  };

  const getDifficultyLevel = (difficulty: string | null): FilterType => {
    if (!difficulty) return "unknown";
    const d = difficulty.toLowerCase();

    // 백준 티어
    if (d.includes("브론즈") || d.includes("bronze")) return "easy";
    if (d.includes("실버") || d.includes("silver")) return "easy";
    if (d.includes("골드") || d.includes("gold")) return "medium";
    if (d.includes("플래티넘") || d.includes("platinum")) return "hard";
    if (d.includes("다이아") || d.includes("diamond")) return "hard";
    if (d.includes("루비") || d.includes("ruby")) return "hard";

    // 프로그래머스 레벨
    if (d.includes("lv.1") || d.includes("level 1") || d === "1") return "easy";
    if (d.includes("lv.2") || d.includes("level 2") || d === "2") return "medium";
    if (d.includes("lv.3") || d.includes("level 3") || d === "3") return "medium";
    if (d.includes("lv.4") || d.includes("level 4") || d === "4") return "hard";
    if (d.includes("lv.5") || d.includes("level 5") || d === "5") return "hard";

    return "unknown";
  };

  const filteredProblems = useMemo(() => {
    return problems.filter((problem) => {
      // 난이도 필터
      if (filter !== "all") {
        const level = getDifficultyLevel(problem.difficulty);
        if (level !== filter) return false;
      }

      // 출처 필터
      if (sourceFilter !== "all" && problem.source !== sourceFilter) {
        return false;
      }

      return true;
    });
  }, [problems, filter, sourceFilter]);

  const filterCounts = useMemo(() => {
    const counts = { all: problems.length, easy: 0, medium: 0, hard: 0, unknown: 0 };
    problems.forEach((p) => {
      const level = getDifficultyLevel(p.difficulty);
      counts[level]++;
    });
    return counts;
  }, [problems]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
        <p className="text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          문제 목록
        </h1>
        <Link
          href="/problems/new"
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
        >
          + 문제 추가
        </Link>
      </div>

      {/* 필터 */}
      {problems.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-4">
          {/* 난이도 필터 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">난이도:</span>
            <div className="flex gap-1">
              {[
                { key: "all", label: "전체", color: "gray" },
                { key: "easy", label: "쉬움", color: "green" },
                { key: "medium", label: "보통", color: "yellow" },
                { key: "hard", label: "어려움", color: "red" },
                { key: "unknown", label: "미분류", color: "gray" },
              ].map(({ key, label, color }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as FilterType)}
                  className={`px-3 py-1 text-sm rounded-full transition-colors ${
                    filter === key
                      ? color === "green"
                        ? "bg-green-600 text-white"
                        : color === "yellow"
                        ? "bg-yellow-500 text-white"
                        : color === "red"
                        ? "bg-red-600 text-white"
                        : "bg-gray-600 text-white"
                      : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
                  }`}
                >
                  {label} ({filterCounts[key as FilterType]})
                </button>
              ))}
            </div>
          </div>

          {/* 출처 필터 */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">출처:</span>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="px-3 py-1 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            >
              <option value="all">전체</option>
              <option value="BAEKJOON">백준</option>
              <option value="PROGRAMMERS">프로그래머스</option>
              <option value="MANUAL">직접 입력</option>
            </select>
          </div>
        </div>
      )}

      {problems.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-4xl mb-4">📝</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            아직 추가된 문제가 없습니다
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            프로그래머스나 백준에서 문제를 추가해보세요!
          </p>
          <Link
            href="/problems/new"
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            첫 문제 추가하기
          </Link>
        </div>
      ) : filteredProblems.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-4xl mb-4">🔍</div>
          <p className="text-gray-600 dark:text-gray-400">
            필터 조건에 맞는 문제가 없습니다.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredProblems.map((problem) => (
            <Link
              key={problem.id}
              href={`/problems/${problem.id}`}
              className="block bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {getSourceBadge(problem.source)}
                    {problem.difficulty && (
                      <span className="px-2 py-1 text-xs font-medium rounded bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300">
                        {problem.difficulty}
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                    {problem.title}
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 line-clamp-2">
                    {problem.description.substring(0, 150)}...
                  </p>
                </div>
                <div className="text-right ml-4">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    테스트케이스: {problem.testCases.length}개
                  </div>
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    제출: {problem._count.submissions}회
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface FailedTest {
  input: string;
  expected: string;
  actual: string;
  status: string;
  errorMessage: string | null;
}

interface Analysis {
  category: string;
  summary: string;
  details: string;
  suggestions: string;
}

interface WrongAnswer {
  id: string;
  problemId: string;
  problemTitle: string;
  code: string;
  language: string;
  status: string;
  createdAt: string;
  analysis: Analysis | null;
  failedTests: FailedTest[];
}

const CATEGORY_LABELS: Record<string, { label: string; color: string }> = {
  TIME_COMPLEXITY: { label: "시간 복잡도", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" },
  SPACE_COMPLEXITY: { label: "공간 복잡도", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
  EDGE_CASE: { label: "엣지 케이스", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-300" },
  OFF_BY_ONE: { label: "Off-by-One", color: "bg-lime-100 text-lime-700 dark:bg-lime-900/30 dark:text-lime-300" },
  ALGORITHM_CHOICE: { label: "알고리즘 선택", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300" },
  DATA_STRUCTURE: { label: "자료구조", color: "bg-teal-100 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300" },
  UNDERSTANDING: { label: "문제 이해", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300" },
  IMPLEMENTATION: { label: "구현 오류", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300" },
};

export default function AnalysisPage() {
  const [wrongAnswers, setWrongAnswers] = useState<WrongAnswer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<string>("all");

  useEffect(() => {
    fetchWrongAnswers();
  }, []);

  const fetchWrongAnswers = async () => {
    try {
      const response = await fetch("/api/analysis");
      const result = await response.json();

      if (result.success) {
        setWrongAnswers(result.data);
      } else {
        setError(result.error);
      }
    } catch {
      setError("오답 노트를 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const filteredAnswers = categoryFilter === "all"
    ? wrongAnswers
    : wrongAnswers.filter((wa) => wa.analysis?.category === categoryFilter);

  const categories = Array.from(
    new Set(wrongAnswers.map((wa) => wa.analysis?.category).filter(Boolean))
  );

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
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          오답 노트
        </h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          총 {wrongAnswers.length}개의 오답
        </span>
      </div>

      {wrongAnswers.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-4xl mb-4">✨</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            아직 오답이 없습니다
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            문제를 풀다가 틀리면 여기에 기록됩니다.
          </p>
          <Link
            href="/problems"
            className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
          >
            문제 풀러 가기
          </Link>
        </div>
      ) : (
        <>
          {/* 카테고리 필터 */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setCategoryFilter("all")}
                className={`px-3 py-1 text-sm rounded-full transition-colors ${
                  categoryFilter === "all"
                    ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-800"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                }`}
              >
                전체 ({wrongAnswers.length})
              </button>
              {categories.map((cat) => {
                const info = CATEGORY_LABELS[cat as string] || { label: cat, color: "bg-gray-100 text-gray-700" };
                const count = wrongAnswers.filter((wa) => wa.analysis?.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setCategoryFilter(cat as string)}
                    className={`px-3 py-1 text-sm rounded-full transition-colors ${
                      categoryFilter === cat
                        ? info.color
                        : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
                    }`}
                  >
                    {info.label} ({count})
                  </button>
                );
              })}
            </div>
          )}

          {/* 오답 목록 */}
          <div className="space-y-4">
            {filteredAnswers.map((wa) => (
              <div
                key={wa.id}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
              >
                {/* 헤더 */}
                <button
                  onClick={() => setExpandedId(expandedId === wa.id ? null : wa.id)}
                  className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-red-500 text-xl">❌</span>
                    <div className="text-left">
                      <Link
                        href={`/problems/${wa.problemId}`}
                        className="font-medium text-gray-900 dark:text-gray-100 hover:text-blue-600 dark:hover:text-blue-400"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {wa.problemTitle}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs px-2 py-0.5 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded">
                          {wa.language}
                        </span>
                        {wa.analysis && (
                          <span className={`text-xs px-2 py-0.5 rounded ${CATEGORY_LABELS[wa.analysis.category]?.color || "bg-gray-100 text-gray-700"}`}>
                            {CATEGORY_LABELS[wa.analysis.category]?.label || wa.analysis.category}
                          </span>
                        )}
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(wa.createdAt).toLocaleDateString("ko-KR")}
                        </span>
                      </div>
                    </div>
                  </div>
                  <svg
                    className={`w-5 h-5 text-gray-400 transition-transform ${expandedId === wa.id ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* 상세 내용 */}
                {expandedId === wa.id && (
                  <div className="border-t border-gray-200 dark:border-gray-700 p-4 space-y-4">
                    {/* 분석 결과 */}
                    {wa.analysis && (
                      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                        <h4 className="font-medium text-red-700 dark:text-red-300 mb-2">
                          분석 결과: {CATEGORY_LABELS[wa.analysis.category]?.label || wa.analysis.category}
                        </h4>
                        <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                          {wa.analysis.summary}
                        </p>
                        {wa.analysis.details && (
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                            {wa.analysis.details}
                          </p>
                        )}
                        {wa.analysis.suggestions && (
                          <div className="mt-3 pt-3 border-t border-red-200 dark:border-red-800">
                            <p className="text-sm font-medium text-green-700 dark:text-green-300">
                              💡 개선 제안
                            </p>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                              {wa.analysis.suggestions}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* 실패한 테스트 케이스 */}
                    {wa.failedTests.length > 0 && (
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                          실패한 테스트 케이스
                        </h4>
                        <div className="space-y-2">
                          {wa.failedTests.slice(0, 3).map((test, i) => (
                            <div
                              key={i}
                              className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 text-sm"
                            >
                              <div className="grid grid-cols-3 gap-4">
                                <div>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">입력</span>
                                  <pre className="mt-1 text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                                    {test.input.substring(0, 100)}{test.input.length > 100 && "..."}
                                  </pre>
                                </div>
                                <div>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">예상 출력</span>
                                  <pre className="mt-1 text-green-600 dark:text-green-400 whitespace-pre-wrap">
                                    {test.expected.substring(0, 100)}{test.expected.length > 100 && "..."}
                                  </pre>
                                </div>
                                <div>
                                  <span className="text-xs text-gray-500 dark:text-gray-400">실제 출력</span>
                                  <pre className="mt-1 text-red-600 dark:text-red-400 whitespace-pre-wrap">
                                    {test.actual?.substring(0, 100) || "(출력 없음)"}
                                    {test.actual && test.actual.length > 100 && "..."}
                                  </pre>
                                </div>
                              </div>
                              {test.errorMessage && (
                                <div className="mt-2 text-red-600 dark:text-red-400 text-xs">
                                  에러: {test.errorMessage}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* 제출한 코드 */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                        제출한 코드
                      </h4>
                      <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-sm">
                        <code>{wa.code}</code>
                      </pre>
                    </div>

                    {/* 다시 풀기 버튼 */}
                    <div className="flex justify-end">
                      <Link
                        href={`/problems/${wa.problemId}`}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                      >
                        다시 풀기
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

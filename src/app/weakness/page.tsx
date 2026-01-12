"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface WeaknessData {
  category: string;
  label: string;
  failCount: number;
  totalCount: number;
  failRate: number;
  recentProblems: {
    id: string;
    title: string;
    failedAt: string;
  }[];
}

interface AlgorithmStat {
  algorithm: string;
  failCount: number;
  totalCount: number;
  failRate: number;
}

interface Recommendation {
  category: string;
  tip: string;
}

interface WeaknessResponse {
  summary: {
    totalSubmissions: number;
    failedSubmissions: number;
    successRate: number;
  };
  weaknesses: WeaknessData[];
  algorithmStats: AlgorithmStat[];
  recommendations: Recommendation[];
}

export default function WeaknessPage() {
  const [data, setData] = useState<WeaknessResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchWeakness();
  }, []);

  const fetchWeakness = async () => {
    try {
      const response = await fetch("/api/weakness");
      const result = await response.json();

      if (result.success) {
        setData(result.data);
      } else {
        setError(result.error);
      }
    } catch {
      setError("약점 분석을 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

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

  if (!data) return null;

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      TIME_COMPLEXITY: "bg-red-500",
      SPACE_COMPLEXITY: "bg-orange-500",
      EDGE_CASE: "bg-yellow-500",
      OFF_BY_ONE: "bg-lime-500",
      ALGORITHM_CHOICE: "bg-green-500",
      DATA_STRUCTURE: "bg-teal-500",
      UNDERSTANDING: "bg-blue-500",
      IMPLEMENTATION: "bg-purple-500",
    };
    return colors[category] || "bg-gray-500";
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        약점 분석
      </h1>

      {/* 요약 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            총 제출
          </div>
          <div className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            {data.summary.totalSubmissions}회
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            실패한 제출
          </div>
          <div className="text-3xl font-bold text-red-600 dark:text-red-400">
            {data.summary.failedSubmissions}회
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
            성공률
          </div>
          <div className="text-3xl font-bold text-green-600 dark:text-green-400">
            {data.summary.successRate.toFixed(1)}%
          </div>
        </div>
      </div>

      {data.summary.totalSubmissions === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
          <div className="text-4xl mb-4">📊</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            아직 제출 기록이 없습니다
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            문제를 풀고 제출하면 약점 분석이 시작됩니다!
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
          {/* 약점 카테고리 */}
          {data.weaknesses.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                오류 유형별 분석
              </h2>
              <div className="space-y-4">
                {data.weaknesses.map((weakness) => (
                  <div key={weakness.category}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {weakness.label}
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {weakness.failCount}회 ({weakness.failRate.toFixed(1)}%)
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full ${getCategoryColor(weakness.category)}`}
                        style={{ width: `${Math.min(weakness.failRate, 100)}%` }}
                      />
                    </div>
                    {weakness.recentProblems.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {weakness.recentProblems.map((problem) => (
                          <Link
                            key={problem.id}
                            href={`/problems/${problem.id}`}
                            className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
                          >
                            {problem.title.substring(0, 20)}...
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 알고리즘별 약점 */}
          {data.algorithmStats.length > 0 && (
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
                알고리즘별 실패율
              </h2>
              <div className="space-y-3">
                {data.algorithmStats.map((stat) => (
                  <div key={stat.algorithm} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {stat.algorithm}
                    </span>
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-red-500"
                          style={{ width: `${Math.min(stat.failRate, 100)}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400 w-16 text-right">
                        {stat.failRate.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 학습 추천 */}
          {data.recommendations.length > 0 && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-5">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
                <span>💡</span> 학습 추천
              </h2>
              <div className="space-y-4">
                {data.recommendations.map((rec, i) => (
                  <div key={i} className="bg-white/50 dark:bg-gray-800/50 rounded-lg p-4">
                    <div className="font-medium text-blue-700 dark:text-blue-300 mb-1">
                      {rec.category}
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {rec.tip}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

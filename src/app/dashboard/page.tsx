"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface DashboardStats {
  totalProblems: number;
  totalSubmissions: number;
  acceptedCount: number;
  wrongAnswerCount: number;
  timeoutCount: number;
  errorCount: number;
  categoryStats: Record<string, number>;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats");
      const result = await response.json();

      if (result.success) {
        setStats(result.data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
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

  const acceptRate = stats && stats.totalSubmissions > 0
    ? Math.round((stats.acceptedCount / stats.totalSubmissions) * 100)
    : 0;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
        학습 대시보드
      </h1>

      {/* 통계 카드 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl leading-none">📝</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats?.totalProblems || 0}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">등록된 문제</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl leading-none">🚀</span>
            <span className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {stats?.totalSubmissions || 0}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">총 제출</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl leading-none -ml-2">🏆</span>
            <span className="text-2xl font-bold text-green-600">
              {stats?.acceptedCount || 0}
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">성공</div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-3xl leading-none">📊</span>
            <span className="text-2xl font-bold text-blue-600">
              {acceptRate}%
            </span>
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">정답률</div>
        </div>
      </div>

      {/* 실패 분석 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            실패 유형 분석
          </h2>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">오답</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{
                      width: `${stats?.totalSubmissions ? (stats.wrongAnswerCount / stats.totalSubmissions) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">
                  {stats?.wrongAnswerCount || 0}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">시간초과</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-orange-500 h-2 rounded-full"
                    style={{
                      width: `${stats?.totalSubmissions ? (stats.timeoutCount / stats.totalSubmissions) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">
                  {stats?.timeoutCount || 0}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">런타임 에러</span>
              <div className="flex items-center gap-2">
                <div className="w-32 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-yellow-500 h-2 rounded-full"
                    style={{
                      width: `${stats?.totalSubmissions ? (stats.errorCount / stats.totalSubmissions) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-8">
                  {stats?.errorCount || 0}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            약점 분석
          </h2>
          {stats?.categoryStats && Object.keys(stats.categoryStats).length > 0 ? (
            <div className="space-y-2">
              {Object.entries(stats.categoryStats)
                .sort(([, a], [, b]) => b - a)
                .slice(0, 5)
                .map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {getCategoryLabel(category)}
                    </span>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      {count}회
                    </span>
                  </div>
                ))}
            </div>
          ) : (
            <p className="text-gray-500 dark:text-gray-400 text-center py-4">
              아직 분석 데이터가 없습니다.
            </p>
          )}
        </div>
      </div>

      {/* 빠른 액션 */}
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-6 text-white">
        <h2 className="text-xl font-bold mb-4">오늘의 학습</h2>
        <p className="mb-4 opacity-90">
          꾸준한 연습이 실력 향상의 지름길입니다!
        </p>
        <Link
          href="/problems"
          className="inline-block px-4 py-2 bg-white text-blue-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
        >
          문제 풀러 가기 →
        </Link>
      </div>
    </div>
  );
}

function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    TIME_COMPLEXITY: "시간복잡도",
    SPACE_COMPLEXITY: "공간복잡도",
    EDGE_CASE: "엣지케이스",
    OFF_BY_ONE: "오프바이원",
    ALGORITHM_CHOICE: "알고리즘 선택",
    DATA_STRUCTURE: "자료구조",
    UNDERSTANDING: "문제 이해",
    IMPLEMENTATION: "구현",
  };
  return labels[category] || category;
}

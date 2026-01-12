"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewProblemPage() {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch("/api/problems", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });

      const result = await response.json();

      if (!result.success) {
        if (response.status === 409 && result.problemId) {
          setError("이미 등록된 문제입니다. 해당 문제로 이동합니다.");
          setTimeout(() => {
            router.push(`/problems/${result.problemId}`);
          }, 1500);
          return;
        }
        setError(result.error || "문제 추가에 실패했습니다.");
        return;
      }

      setSuccess(`"${result.data.title}" 문제가 추가되었습니다!`);
      setTimeout(() => {
        router.push(`/problems/${result.data.id}`);
      }, 1500);
    } catch {
      setError("네트워크 오류가 발생했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6">
        새 문제 추가
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="url"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
            >
              문제 URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.acmicpc.net/problem/1000 또는 https://school.programmers.co.kr/learn/courses/30/lessons/12345"
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-gray-100"
              required
              disabled={isLoading}
            />
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              프로그래머스 또는 백준 문제 URL을 입력하세요.
            </p>
          </div>

          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400">{error}</p>
            </div>
          )}

          {success && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-600 dark:text-green-400">{success}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || !url}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-2">
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                스크래핑 중...
              </span>
            ) : (
              "문제 추가"
            )}
          </button>
        </form>
      </div>

      <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
        <h2 className="font-semibold text-blue-800 dark:text-blue-300 mb-3">
          지원하는 사이트
        </h2>
        <ul className="space-y-2 text-sm text-blue-700 dark:text-blue-400">
          <li className="flex items-center gap-2">
            <span>✓</span>
            <span>백준 Online Judge (acmicpc.net)</span>
          </li>
          <li className="flex items-center gap-2">
            <span>✓</span>
            <span>프로그래머스 (programmers.co.kr)</span>
          </li>
        </ul>
      </div>
    </div>
  );
}

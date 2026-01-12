"use client";

import type { JudgeResult, ResultStatus } from "@/types";

interface ResultPanelProps {
  results: JudgeResult[];
}

const STATUS_CONFIG: Record<ResultStatus, { label: string; bg: string; text: string }> = {
  PASSED: {
    label: "통과",
    bg: "bg-green-100 dark:bg-green-900/30",
    text: "text-green-700 dark:text-green-300",
  },
  FAILED: {
    label: "오답",
    bg: "bg-red-100 dark:bg-red-900/30",
    text: "text-red-700 dark:text-red-300",
  },
  ERROR: {
    label: "에러",
    bg: "bg-yellow-100 dark:bg-yellow-900/30",
    text: "text-yellow-700 dark:text-yellow-300",
  },
  TIMEOUT: {
    label: "시간초과",
    bg: "bg-orange-100 dark:bg-orange-900/30",
    text: "text-orange-700 dark:text-orange-300",
  },
};

export function ResultPanel({ results }: ResultPanelProps) {
  return (
    <div className="space-y-2">
      {results.map((result, index) => {
        const config = STATUS_CONFIG[result.status];

        return (
          <div
            key={index}
            className={`p-3 rounded-lg border ${config.bg} border-opacity-50`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                테스트케이스 {result.testCaseIndex + 1}
              </span>
              <span className={`px-2 py-0.5 text-xs font-medium rounded ${config.bg} ${config.text}`}>
                {config.label}
              </span>
            </div>

            {result.status !== "PASSED" && (
              <div className="space-y-2 text-sm">
                <div>
                  <span className="text-gray-500 dark:text-gray-400">기대 출력:</span>
                  <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                    {result.expected}
                  </pre>
                </div>
                <div>
                  <span className="text-gray-500 dark:text-gray-400">실제 출력:</span>
                  <pre className="mt-1 p-2 bg-gray-100 dark:bg-gray-800 rounded text-xs overflow-x-auto">
                    {result.actual || "(출력 없음)"}
                  </pre>
                </div>
                {result.errorMessage && (
                  <div>
                    <span className="text-gray-500 dark:text-gray-400">에러:</span>
                    <pre className="mt-1 p-2 bg-red-50 dark:bg-red-900/20 rounded text-xs text-red-600 dark:text-red-400 overflow-x-auto">
                      {result.errorMessage}
                    </pre>
                  </div>
                )}
              </div>
            )}

            {result.runtime !== undefined && result.status === "PASSED" && (
              <div className="text-xs text-gray-500 dark:text-gray-400">
                실행 시간: {result.runtime}ms
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { useState } from "react";
import type { Solution } from "@prisma/client";

interface SolutionViewProps {
  solution: Solution;
}

type HintLevel = 0 | 1 | 2 | 3 | 4;

export function SolutionView({ solution }: SolutionViewProps) {
  const [hintLevel, setHintLevel] = useState<HintLevel>(0);

  const hints = solution.hints.split("---").map((h) => h.trim()).filter(Boolean);

  const revealNextHint = () => {
    if (hintLevel < 4) {
      setHintLevel((prev) => (prev + 1) as HintLevel);
    }
  };

  const resetHints = () => {
    setHintLevel(0);
  };

  return (
    <div className="space-y-4">
      {/* 힌트 단계 */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <span className="text-xl">💡</span> 힌트
          </h3>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {hintLevel}/4 단계
            </span>
            {hintLevel > 0 && (
              <button
                onClick={resetHints}
                className="text-xs text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              >
                초기화
              </button>
            )}
          </div>
        </div>

        {/* 힌트 진행바 */}
        <div className="flex gap-1 mb-4">
          {[1, 2, 3, 4].map((level) => (
            <div
              key={level}
              className={`h-2 flex-1 rounded-full transition-colors ${
                level <= hintLevel
                  ? "bg-yellow-500"
                  : "bg-gray-200 dark:bg-gray-700"
              }`}
            />
          ))}
        </div>

        {/* 힌트 내용 */}
        <div className="space-y-3">
          {hintLevel >= 1 && (
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 mb-1">
                힌트 1: 접근법 키워드
              </div>
              <p className="text-gray-700 dark:text-gray-300">
                {solution.approach}
              </p>
            </div>
          )}

          {hintLevel >= 2 && solution.algorithm && (
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 mb-1">
                힌트 2: 알고리즘/자료구조
              </div>
              <p className="text-gray-700 dark:text-gray-300">
                {solution.algorithm}
              </p>
              {(solution.timeComplexity || solution.spaceComplexity) && (
                <div className="mt-2 flex gap-4 text-sm">
                  {solution.timeComplexity && (
                    <span className="text-gray-500 dark:text-gray-400">
                      시간: {solution.timeComplexity}
                    </span>
                  )}
                  {solution.spaceComplexity && (
                    <span className="text-gray-500 dark:text-gray-400">
                      공간: {solution.spaceComplexity}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          {hintLevel >= 3 && hints.length > 0 && (
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 mb-1">
                힌트 3: 구현 힌트
              </div>
              <ul className="space-y-1">
                {hints.map((hint, i) => (
                  <li key={i} className="text-gray-700 dark:text-gray-300 flex items-start gap-2">
                    <span className="text-yellow-500">•</span>
                    {hint}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {hintLevel >= 4 && (
            <div className="p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <div className="text-xs font-medium text-yellow-600 dark:text-yellow-400 mb-1">
                힌트 4: 전체 해설
              </div>
              <div className="text-gray-700 dark:text-gray-300 whitespace-pre-wrap">
                {solution.explanation}
              </div>
            </div>
          )}
        </div>

        {/* 힌트 보기 버튼 */}
        {hintLevel < 4 && (
          <button
            onClick={revealNextHint}
            className="mt-4 w-full py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded-lg transition-colors"
          >
            {hintLevel === 0 ? "첫 번째 힌트 보기" : "다음 힌트 보기"}
          </button>
        )}
      </div>

      {/* 예시 코드 (힌트 4단계 이후) */}
      {hintLevel >= 4 && solution.sampleCode && (
        <div className="bg-gray-900 rounded-xl p-5">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-gray-100 flex items-center gap-2">
              <span className="text-xl">📝</span> 예시 코드
              {solution.language && (
                <span className="text-xs px-2 py-0.5 bg-gray-700 rounded">
                  {solution.language}
                </span>
              )}
            </h3>
          </div>
          <pre className="text-sm text-gray-300 overflow-x-auto">
            <code>{solution.sampleCode}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

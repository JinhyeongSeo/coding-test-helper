"use client";

import { useState } from "react";
import { CodeBlock, ContentRenderer } from "@/components/CodeHighlight";
import {
  concepts,
  categoryLabels,
  difficultyLabels,
  type Category,
  type Concept,
} from "@/data/concepts";

export default function LearnPage() {
  const [selectedCategory, setSelectedCategory] = useState<Category | "all">("all");
  const [selectedConcept, setSelectedConcept] = useState<Concept | null>(null);
  const [codeTab, setCodeTab] = useState(0);

  const filteredConcepts = selectedCategory === "all"
    ? concepts
    : concepts.filter((c) => c.category === selectedCategory);

  if (selectedConcept) {
    return (
      <div className="space-y-6">
        {/* 뒤로 가기 */}
        <button
          onClick={() => setSelectedConcept(null)}
          className="flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          목록으로
        </button>

        {/* 제목 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-center gap-3 mb-4">
            <span className="text-3xl">{categoryLabels[selectedConcept.category].icon}</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {selectedConcept.title}
              </h1>
              <div className="flex items-center gap-2 mt-1">
                <span className={`px-2 py-0.5 text-xs rounded ${categoryLabels[selectedConcept.category].color}`}>
                  {categoryLabels[selectedConcept.category].label}
                </span>
                <span className={`px-2 py-0.5 text-xs rounded ${difficultyLabels[selectedConcept.difficulty].color}`}>
                  {difficultyLabels[selectedConcept.difficulty].label}
                </span>
              </div>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400">{selectedConcept.description}</p>

          {/* 복잡도 */}
          {(selectedConcept.timeComplexity || selectedConcept.spaceComplexity) && (
            <div className="flex gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              {selectedConcept.timeComplexity && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">시간:</span>
                  <code className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                    {selectedConcept.timeComplexity}
                  </code>
                </div>
              )}
              {selectedConcept.spaceComplexity && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-500 dark:text-gray-400">공간:</span>
                  <code className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded text-sm">
                    {selectedConcept.spaceComplexity}
                  </code>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 활용 사례 */}
        {selectedConcept.useCases.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
              활용 사례
            </h2>
            <ul className="space-y-2">
              {selectedConcept.useCases.map((useCase, i) => (
                <li key={i} className="flex items-start gap-2 text-gray-600 dark:text-gray-400">
                  <span className="text-green-500 mt-1">•</span>
                  {useCase}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* 상세 설명 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">
            상세 설명
          </h2>
          <div className="prose prose-gray dark:prose-invert max-w-none">
            <ContentRenderer content={selectedConcept.content} />
          </div>
        </div>

        {/* 코드 예제 */}
        {selectedConcept.codeExamples.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="border-b border-gray-200 dark:border-gray-700 p-4">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                코드 예제
              </h2>
            </div>

            {/* 언어 탭 */}
            {selectedConcept.codeExamples.length > 1 && (
              <div className="flex border-b border-gray-200 dark:border-gray-700">
                {selectedConcept.codeExamples.map((example, i) => (
                  <button
                    key={i}
                    onClick={() => setCodeTab(i)}
                    className={`px-4 py-2 text-sm font-medium transition-colors ${
                      codeTab === i
                        ? "text-blue-600 border-b-2 border-blue-600 dark:text-blue-400"
                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                    }`}
                  >
                    {example.language.toUpperCase()}
                  </button>
                ))}
              </div>
            )}

            <CodeBlock
              code={selectedConcept.codeExamples[codeTab]?.code || ""}
              language={selectedConcept.codeExamples[codeTab]?.language || "python"}
            />
          </div>
        )}

        {/* 관련 문제 */}
        {selectedConcept.relatedProblems.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3">
              관련 문제
            </h2>
            <div className="flex flex-wrap gap-2">
              {selectedConcept.relatedProblems.map((problem, i) => (
                <span
                  key={i}
                  className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
                >
                  {problem}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          개념 학습
        </h1>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          {filteredConcepts.length}개의 개념
        </span>
      </div>

      {/* 카테고리 필터 */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSelectedCategory("all")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            selectedCategory === "all"
              ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-800"
              : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
          }`}
        >
          전체
        </button>
        {Object.entries(categoryLabels).map(([key, { label, icon }]) => (
          <button
            key={key}
            onClick={() => setSelectedCategory(key as Category)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
              selectedCategory === key
                ? "bg-gray-800 text-white dark:bg-gray-200 dark:text-gray-800"
                : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300"
            }`}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </div>

      {/* 개념 목록 */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredConcepts.map((concept) => (
          <button
            key={concept.id}
            onClick={() => {
              setSelectedConcept(concept);
              setCodeTab(0);
            }}
            className="text-left bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
          >
            <div className="flex items-start gap-3">
              <span className="text-2xl">{categoryLabels[concept.category].icon}</span>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-1">
                  {concept.title}
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
                  {concept.description}
                </p>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 text-xs rounded ${categoryLabels[concept.category].color}`}>
                    {categoryLabels[concept.category].label}
                  </span>
                  <span className={`px-2 py-0.5 text-xs rounded ${difficultyLabels[concept.difficulty].color}`}>
                    {difficultyLabels[concept.difficulty].label}
                  </span>
                  {concept.timeComplexity && (
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {concept.timeComplexity}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* 더 추가 예정 안내 */}
      <div className="text-center py-8 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-600">
        <p className="text-gray-600 dark:text-gray-400">
          더 많은 알고리즘과 자료구조 개념이 추가될 예정입니다!
        </p>
        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
          그래프, 트리, 문자열 알고리즘, 수학 등
        </p>
      </div>
    </div>
  );
}

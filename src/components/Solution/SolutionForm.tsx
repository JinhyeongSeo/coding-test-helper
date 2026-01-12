"use client";

import { useState } from "react";
import { Language } from "@prisma/client";

interface SolutionFormProps {
  problemId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const LANGUAGES: { value: Language; label: string }[] = [
  { value: "PYTHON", label: "Python" },
  { value: "JAVASCRIPT", label: "JavaScript" },
  { value: "TYPESCRIPT", label: "TypeScript" },
  { value: "JAVA", label: "Java" },
  { value: "CPP", label: "C++" },
  { value: "C", label: "C" },
];

export function SolutionForm({ problemId, onSuccess, onCancel }: SolutionFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    approach: "",
    algorithm: "",
    timeComplexity: "",
    spaceComplexity: "",
    hints: "",
    explanation: "",
    sampleCode: "",
    language: "PYTHON" as Language,
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/solutions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId,
          ...formData,
        }),
      });

      const result = await response.json();

      if (result.success) {
        onSuccess();
      } else {
        setError(result.error);
      }
    } catch {
      setError("해설 저장 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          접근법 키워드 (힌트 1) *
        </label>
        <input
          type="text"
          name="approach"
          value={formData.approach}
          onChange={handleChange}
          placeholder="예: 투 포인터, 그리디, DP"
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            알고리즘/자료구조 (힌트 2)
          </label>
          <input
            type="text"
            name="algorithm"
            value={formData.algorithm}
            onChange={handleChange}
            placeholder="예: 이분탐색, 해시맵"
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
          />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              시간복잡도
            </label>
            <input
              type="text"
              name="timeComplexity"
              value={formData.timeComplexity}
              onChange={handleChange}
              placeholder="O(n)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              공간복잡도
            </label>
            <input
              type="text"
              name="spaceComplexity"
              value={formData.spaceComplexity}
              onChange={handleChange}
              placeholder="O(1)"
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
            />
          </div>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          구현 힌트 (힌트 3) * <span className="text-xs text-gray-500">--- 로 구분</span>
        </label>
        <textarea
          name="hints"
          value={formData.hints}
          onChange={handleChange}
          placeholder="정렬 후 양 끝에서 시작&#10;---&#10;합이 target보다 크면 right--&#10;---&#10;합이 target보다 작으면 left++"
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          전체 해설 (힌트 4) *
        </label>
        <textarea
          name="explanation"
          value={formData.explanation}
          onChange={handleChange}
          placeholder="문제 풀이에 대한 상세한 설명을 작성하세요..."
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          예시 코드
        </label>
        <div className="flex gap-2 mb-2">
          <select
            name="language"
            value={formData.language}
            onChange={handleChange}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg dark:bg-gray-700 dark:text-gray-100"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
        <textarea
          name="sampleCode"
          value={formData.sampleCode}
          onChange={handleChange}
          placeholder="정답 코드를 작성하세요..."
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg font-mono text-sm dark:bg-gray-700 dark:text-gray-100"
        />
      </div>

      {error && (
        <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 text-sm">{error}</p>
        </div>
      )}

      <div className="flex gap-2 justify-end">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg transition-colors"
        >
          {isSubmitting ? "저장 중..." : "해설 저장"}
        </button>
      </div>
    </form>
  );
}

"use client";

interface AnalysisCardProps {
  analysis: {
    category: string;
    summary: string;
    details: string;
    suggestions: string;
    relatedConcepts?: string;
  };
}

const CATEGORY_CONFIG: Record<string, { icon: string; label: string; color: string }> = {
  TIME_COMPLEXITY: {
    icon: "⏱️",
    label: "시간복잡도",
    color: "orange",
  },
  SPACE_COMPLEXITY: {
    icon: "💾",
    label: "공간복잡도",
    color: "purple",
  },
  EDGE_CASE: {
    icon: "🎯",
    label: "엣지케이스",
    color: "yellow",
  },
  OFF_BY_ONE: {
    icon: "🔢",
    label: "오프바이원",
    color: "red",
  },
  ALGORITHM_CHOICE: {
    icon: "🧠",
    label: "알고리즘",
    color: "blue",
  },
  DATA_STRUCTURE: {
    icon: "📊",
    label: "자료구조",
    color: "green",
  },
  UNDERSTANDING: {
    icon: "📖",
    label: "문제이해",
    color: "indigo",
  },
  IMPLEMENTATION: {
    icon: "🔧",
    label: "구현",
    color: "gray",
  },
};

export function AnalysisCard({ analysis }: AnalysisCardProps) {
  const config = CATEGORY_CONFIG[analysis.category] || CATEGORY_CONFIG.IMPLEMENTATION;
  const suggestions = analysis.suggestions ? analysis.suggestions.split("\n").filter(Boolean) : [];
  const relatedConcepts = analysis.relatedConcepts ? analysis.relatedConcepts.split(",").map(s => s.trim()) : [];

  return (
    <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 border border-red-200 dark:border-red-800 rounded-xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-2xl">{config.icon}</span>
        <div>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            오답 분석
          </h3>
          <span className={`text-xs px-2 py-0.5 rounded bg-${config.color}-100 dark:bg-${config.color}-900/30 text-${config.color}-700 dark:text-${config.color}-300`}>
            {config.label}
          </span>
        </div>
      </div>

      <p className="text-gray-800 dark:text-gray-200 font-medium mb-3">
        {analysis.summary}
      </p>

      {analysis.details && (
        <div className="text-sm text-gray-700 dark:text-gray-300 mb-3 whitespace-pre-wrap bg-white/50 dark:bg-gray-800/50 rounded p-3">
          {analysis.details}
        </div>
      )}

      {suggestions.length > 0 && (
        <div className="mb-3">
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            💡 개선 포인트
          </h4>
          <ul className="space-y-1">
            {suggestions.map((suggestion, index) => (
              <li
                key={index}
                className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2"
              >
                <span className="text-blue-500">•</span>
                {suggestion}
              </li>
            ))}
          </ul>
        </div>
      )}

      {relatedConcepts.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            📚 관련 개념
          </h4>
          <div className="flex flex-wrap gap-2">
            {relatedConcepts.map((concept, index) => (
              <span
                key={index}
                className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded"
              >
                {concept}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

"use client";

import { useEffect, useState, useCallback, use } from "react";
import Link from "next/link";
import { CodeEditor, LanguageSelector } from "@/components/Editor";
import { ResultPanel } from "@/components/Judge/ResultPanel";
import { AnalysisCard } from "@/components/Analysis/AnalysisCard";
import { SolutionView, SolutionForm } from "@/components/Solution";
import { getLanguageTemplate } from "@/lib/services/codeRunner";
import type { Language, ProblemWithAll, JudgeResult } from "@/types";
import type { Solution } from "@prisma/client";

interface PageProps {
  params: Promise<{ id: string }>;
}

type TabType = "problem" | "solution";

export default function ProblemPage({ params }: PageProps) {
  const { id } = use(params);
  const [problem, setProblem] = useState<ProblemWithAll | null>(null);
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState<Language>("PYTHON");
  const [isLoading, setIsLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [output, setOutput] = useState("");
  const [judgeResults, setJudgeResults] = useState<JudgeResult[]>([]);
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysisData, setAnalysisData] = useState<{
    category: string;
    summary: string;
    details: string;
    suggestions: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  // 해설 관련 상태
  const [activeTab, setActiveTab] = useState<TabType>("problem");
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [showSolutionForm, setShowSolutionForm] = useState(false);

  useEffect(() => {
    fetchProblem();
  }, [id]);

  const fetchProblem = async () => {
    try {
      const response = await fetch(`/api/problems/${id}`);
      const result = await response.json();

      if (result.success) {
        setProblem(result.data);
        setSolutions(result.data.solutions || []);
        setCode(getLanguageTemplate("PYTHON"));
      } else {
        setError(result.error);
      }
    } catch {
      setError("문제를 불러오는데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLanguageChange = useCallback((newLang: Language) => {
    setLanguage(newLang);
    setCode(getLanguageTemplate(newLang));
  }, []);

  const handleRun = async () => {
    if (!problem?.testCases[0]) return;

    setIsRunning(true);
    setOutput("");
    setError(null);

    try {
      const response = await fetch("/api/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          language,
          input: problem.testCases[0].input,
        }),
      });

      const result = await response.json();

      if (result.success) {
        const { data } = result;
        if (data.error) {
          setOutput(`에러: ${data.error}\n${data.stderr}`);
        } else if (data.stderr) {
          setOutput(`출력:\n${data.stdout}\n\n에러:\n${data.stderr}`);
        } else {
          setOutput(`출력:\n${data.stdout}\n\n실행 시간: ${data.runtime}ms`);
        }
      } else {
        setOutput(`오류: ${result.error}`);
      }
    } catch {
      setOutput("코드 실행 중 오류가 발생했습니다.");
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem) return;

    setIsSubmitting(true);
    setJudgeResults([]);
    setShowAnalysis(false);
    setAnalysisData(null);

    try {
      const response = await fetch("/api/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          problemId: problem.id,
          code,
          language,
        }),
      });

      const result = await response.json();

      if (result.success) {
        setJudgeResults(result.data.results);

        // 오답이 있으면 분석 요청
        const hasFailed = result.data.results.some(
          (r: JudgeResult) => r.status !== "PASSED"
        );

        if (hasFailed && result.data.analysis) {
          setAnalysisData(result.data.analysis);
          setShowAnalysis(true);
        }
      } else {
        setError(result.error);
      }
    } catch {
      setError("제출 중 오류가 발생했습니다.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSolutionAdded = () => {
    setShowSolutionForm(false);
    fetchProblem(); // 해설 목록 새로고침
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
        <p className="text-red-600 dark:text-red-400">{error || "문제를 찾을 수 없습니다."}</p>
        <Link href="/problems" className="mt-4 inline-block text-blue-600 hover:underline">
          문제 목록으로 돌아가기
        </Link>
      </div>
    );
  }

  const allPassed = judgeResults.length > 0 && judgeResults.every((r) => r.status === "PASSED");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
      {/* 왼쪽: 문제 설명 / 해설 */}
      <div className="overflow-y-auto bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
        {/* 탭 헤더 */}
        <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
          <div className="flex">
            <button
              onClick={() => setActiveTab("problem")}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                activeTab === "problem"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              📝 문제
            </button>
            <button
              onClick={() => setActiveTab("solution")}
              className={`flex-1 py-3 px-4 text-sm font-medium transition-colors ${
                activeTab === "solution"
                  ? "text-blue-600 border-b-2 border-blue-600"
                  : "text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
              }`}
            >
              💡 해설 {solutions.length > 0 && `(${solutions.length})`}
            </button>
          </div>
        </div>

        <div className="p-6">
          {activeTab === "problem" ? (
            <>
              <div className="mb-4">
                <Link
                  href="/problems"
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  ← 문제 목록
                </Link>
              </div>

              <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
                {problem.title}
              </h1>

              {problem.difficulty && (
                <span className="inline-block px-2 py-1 text-xs font-medium rounded bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 mb-4">
                  {problem.difficulty}
                </span>
              )}

              <div className="prose prose-sm dark:prose-invert max-w-none">
                <h3 className="text-lg font-semibold mt-4">문제 설명</h3>
                <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                  {problem.description}
                </div>

                {problem.inputDesc && (
                  <>
                    <h3 className="text-lg font-semibold mt-4">입력</h3>
                    <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                      {problem.inputDesc}
                    </div>
                  </>
                )}

                {problem.outputDesc && (
                  <>
                    <h3 className="text-lg font-semibold mt-4">출력</h3>
                    <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                      {problem.outputDesc}
                    </div>
                  </>
                )}

                {problem.constraints && (
                  <>
                    <h3 className="text-lg font-semibold mt-4">제한 사항</h3>
                    <div className="whitespace-pre-wrap text-gray-700 dark:text-gray-300">
                      {problem.constraints}
                    </div>
                  </>
                )}

                <h3 className="text-lg font-semibold mt-4">예제</h3>
                {problem.testCases.map((tc, i) => (
                  <div key={tc.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 mb-4">
                    <div className="mb-2">
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        입력 {i + 1}
                      </span>
                      <pre className="mt-1 text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                        {tc.input}
                      </pre>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                        출력 {i + 1}
                      </span>
                      <pre className="mt-1 text-sm bg-gray-100 dark:bg-gray-800 p-2 rounded overflow-x-auto">
                        {tc.output}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-gray-100">
                  해설
                </h2>
                {solutions.length === 0 && !showSolutionForm && (
                  <button
                    onClick={() => setShowSolutionForm(true)}
                    className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    + 직접 작성
                  </button>
                )}
              </div>

              {showSolutionForm ? (
                <SolutionForm
                  problemId={problem.id}
                  onSuccess={handleSolutionAdded}
                  onCancel={() => setShowSolutionForm(false)}
                />
              ) : solutions.length > 0 ? (
                <div className="space-y-6">
                  {solutions.map((solution) => (
                    <SolutionView key={solution.id} solution={solution} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="text-4xl mb-4">💡</div>
                  <p className="text-gray-600 dark:text-gray-400 mb-2">
                    아직 등록된 해설이 없습니다.
                  </p>
                  <p className="text-gray-500 dark:text-gray-500 text-sm mb-6">
                    Claude Code에서 &quot;해설 생성해줘&quot;라고 요청하세요.
                  </p>
                  <button
                    onClick={() => setShowSolutionForm(true)}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                  >
                    직접 작성하기
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* 오른쪽: 에디터 및 결과 */}
      <div className="flex flex-col gap-4 overflow-hidden">
        {/* 에디터 영역 */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
          <div className="flex items-center justify-between p-3 border-b border-gray-200 dark:border-gray-700">
            <LanguageSelector value={language} onChange={handleLanguageChange} />
            <div className="flex gap-2">
              <button
                onClick={handleRun}
                disabled={isRunning || isSubmitting}
                className="px-4 py-2 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {isRunning ? "실행 중..." : "실행"}
              </button>
              <button
                onClick={handleSubmit}
                disabled={isRunning || isSubmitting}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white text-sm font-medium rounded-lg transition-colors"
              >
                {isSubmitting ? "채점 중..." : "제출"}
              </button>
            </div>
          </div>
          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            height="400px"
          />
        </div>

        {/* 결과 영역 */}
        <div className="h-64 overflow-y-auto bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          {judgeResults.length > 0 ? (
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  채점 결과
                </h3>
                {allPassed ? (
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm font-medium rounded">
                    모두 통과!
                  </span>
                ) : (
                  <span className="px-2 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 text-sm font-medium rounded">
                    실패
                  </span>
                )}
              </div>
              <ResultPanel results={judgeResults} />

              {showAnalysis && analysisData && (
                <div className="mt-4">
                  <AnalysisCard analysis={analysisData} />
                </div>
              )}
            </div>
          ) : output ? (
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2">
                실행 결과
              </h3>
              <pre className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap bg-gray-50 dark:bg-gray-900 p-3 rounded">
                {output}
              </pre>
            </div>
          ) : (
            <div className="text-center text-gray-500 dark:text-gray-400 py-8">
              코드를 실행하거나 제출하면 결과가 여기에 표시됩니다.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

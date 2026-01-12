import type {
  Problem,
  TestCase,
  Submission,
  TestResult,
  Analysis,
  Solution,
  Source,
  Language,
  SubmissionStatus,
  ResultStatus
} from "@prisma/client";

// Re-export Prisma types
export type {
  Problem,
  TestCase,
  Submission,
  TestResult,
  Analysis,
  Solution
};

export { Source, Language, SubmissionStatus, ResultStatus };

// Extended types with relations
export type ProblemWithTestCases = Problem & {
  testCases: TestCase[];
};

export type ProblemWithAll = Problem & {
  testCases: TestCase[];
  submissions: SubmissionWithResults[];
  solutions: Solution[];
};

export type SubmissionWithResults = Submission & {
  results: TestResult[];
  analysis?: Analysis | null;
};

// Input types for creating/updating
export interface CreateProblemInput {
  title: string;
  description: string;
  source: Source;
  sourceUrl: string;
  difficulty?: string;
  category?: string;
  inputDesc?: string;
  outputDesc?: string;
  constraints?: string;
  testCases: {
    input: string;
    output: string;
    isHidden?: boolean;
  }[];
}

export interface CreateSubmissionInput {
  problemId: string;
  code: string;
  language: Language;
}

// Code execution types
export interface CodeExecutionRequest {
  code: string;
  language: Language;
  input: string;
  timeout?: number;
}

export interface CodeExecutionResult {
  stdout: string;
  stderr: string;
  exitCode: number;
  runtime: number;
  memory?: number;
  error?: string;
}

// Analysis types
export type AnalysisCategory =
  | "ALGORITHM_CHOICE"
  | "EDGE_CASE"
  | "OFF_BY_ONE"
  | "DATA_STRUCTURE"
  | "UNDERSTANDING"
  | "IMPLEMENTATION"
  | "TIME_COMPLEXITY"
  | "SPACE_COMPLEXITY";

export interface AnalysisResult {
  category: AnalysisCategory;
  summary: string;
  details: string;
  suggestions: string[];
  relatedConcepts?: string[];
}

// UI State types
export interface EditorState {
  code: string;
  language: Language;
  isRunning: boolean;
  isSubmitting: boolean;
}

export interface JudgeResult {
  testCaseIndex: number;
  status: ResultStatus;
  expected: string;
  actual: string;
  runtime?: number;
  errorMessage?: string;
}

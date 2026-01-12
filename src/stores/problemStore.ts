import { create } from "zustand";
import type { ProblemWithTestCases, JudgeResult, SubmissionStatus } from "@/types";

interface ProblemState {
  currentProblem: ProblemWithTestCases | null;
  judgeResults: JudgeResult[];
  submissionStatus: SubmissionStatus | null;
  isLoading: boolean;
}

interface ProblemActions {
  setCurrentProblem: (problem: ProblemWithTestCases | null) => void;
  setJudgeResults: (results: JudgeResult[]) => void;
  addJudgeResult: (result: JudgeResult) => void;
  setSubmissionStatus: (status: SubmissionStatus | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  reset: () => void;
}

const initialState: ProblemState = {
  currentProblem: null,
  judgeResults: [],
  submissionStatus: null,
  isLoading: false,
};

export const useProblemStore = create<ProblemState & ProblemActions>((set) => ({
  ...initialState,

  setCurrentProblem: (problem) => set({ currentProblem: problem }),
  setJudgeResults: (results) => set({ judgeResults: results }),
  addJudgeResult: (result) =>
    set((state) => ({ judgeResults: [...state.judgeResults, result] })),
  setSubmissionStatus: (status) => set({ submissionStatus: status }),
  setIsLoading: (isLoading) => set({ isLoading }),
  reset: () => set(initialState),
}));

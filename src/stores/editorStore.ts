import { create } from "zustand";
import { Language } from "@/types";

interface EditorState {
  code: string;
  language: Language;
  isRunning: boolean;
  isSubmitting: boolean;
  output: string;
  error: string | null;
}

interface EditorActions {
  setCode: (code: string) => void;
  setLanguage: (language: Language) => void;
  setIsRunning: (isRunning: boolean) => void;
  setIsSubmitting: (isSubmitting: boolean) => void;
  setOutput: (output: string) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: EditorState = {
  code: "",
  language: "PYTHON",
  isRunning: false,
  isSubmitting: false,
  output: "",
  error: null,
};

export const useEditorStore = create<EditorState & EditorActions>((set) => ({
  ...initialState,

  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setIsRunning: (isRunning) => set({ isRunning }),
  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
  setOutput: (output) => set({ output, error: null }),
  setError: (error) => set({ error, output: "" }),
  reset: () => set(initialState),
}));

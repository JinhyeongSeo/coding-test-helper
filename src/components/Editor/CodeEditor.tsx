"use client";

import { useCallback } from "react";
import Editor from "@monaco-editor/react";
import { Language } from "@prisma/client";

interface CodeEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: Language;
  readOnly?: boolean;
  height?: string;
}

const LANGUAGE_MAP: Record<Language, string> = {
  PYTHON: "python",
  JAVASCRIPT: "javascript",
  TYPESCRIPT: "typescript",
  JAVA: "java",
  CPP: "cpp",
  C: "c",
};

export function CodeEditor({
  value,
  onChange,
  language,
  readOnly = false,
  height = "400px",
}: CodeEditorProps) {
  const handleChange = useCallback(
    (val: string | undefined) => {
      onChange(val || "");
    },
    [onChange]
  );

  return (
    <div className="border border-gray-300 dark:border-gray-600 rounded-lg overflow-hidden">
      <Editor
        height={height}
        language={LANGUAGE_MAP[language] || "plaintext"}
        value={value}
        onChange={handleChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          automaticLayout: true,
          tabSize: 2,
          wordWrap: "on",
          readOnly,
          padding: { top: 16 },
        }}
        loading={
          <div className="flex items-center justify-center h-full bg-gray-900 text-gray-400">
            에디터 로딩 중...
          </div>
        }
      />
    </div>
  );
}

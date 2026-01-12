"use client";

import React from "react";
import { CodeBlock } from "./CodeBlock";

interface ContentRendererProps {
  content: string;
}

export function ContentRenderer({ content }: ContentRendererProps) {
  const elements: React.ReactNode[] = [];
  const lines = content.split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // 코드 블록 시작 감지
    if (line.startsWith("```")) {
      const language = line.slice(3).trim() || "python";
      const codeLines: string[] = [];
      i++;

      while (i < lines.length && !lines[i].startsWith("```")) {
        codeLines.push(lines[i]);
        i++;
      }

      elements.push(
        <div key={`code-${i}`} className="my-4">
          <CodeBlock code={codeLines.join("\n")} language={language} />
        </div>
      );
      i++; // 닫는 ``` 스킵
      continue;
    }

    // 헤더
    if (line.startsWith("## ")) {
      elements.push(
        <h3 key={i} className="text-lg font-semibold mt-6 mb-2 text-gray-900 dark:text-gray-100">
          {line.replace("## ", "")}
        </h3>
      );
    } else if (line.startsWith("### ")) {
      elements.push(
        <h4 key={i} className="text-base font-medium mt-4 mb-2 text-gray-800 dark:text-gray-200">
          {line.replace("### ", "")}
        </h4>
      );
    }
    // 리스트
    else if (line.startsWith("- ")) {
      elements.push(
        <li key={i} className="ml-4 text-gray-600 dark:text-gray-400">
          {line.replace("- ", "")}
        </li>
      );
    }
    // 테이블 행
    else if (line.startsWith("| ")) {
      elements.push(
        <code key={i} className="block text-sm bg-gray-100 dark:bg-gray-700 p-2 rounded font-mono">
          {line}
        </code>
      );
    }
    // 인라인 코드가 있는 일반 텍스트
    else if (line.includes("`")) {
      const parts = line.split(/(`[^`]+`)/g);
      elements.push(
        <p key={i} className="text-gray-600 dark:text-gray-400 mb-2">
          {parts.map((part, idx) => {
            if (part.startsWith("`") && part.endsWith("`")) {
              return (
                <code key={idx} className="px-1.5 py-0.5 bg-gray-100 dark:bg-gray-700 rounded text-sm font-mono text-pink-500 dark:text-pink-400">
                  {part.slice(1, -1)}
                </code>
              );
            }
            return part;
          })}
        </p>
      );
    }
    // 빈 줄
    else if (line.trim() === "") {
      elements.push(<br key={i} />);
    }
    // 일반 텍스트
    else {
      elements.push(
        <p key={i} className="text-gray-600 dark:text-gray-400 mb-2">
          {line}
        </p>
      );
    }

    i++;
  }

  return <>{elements}</>;
}

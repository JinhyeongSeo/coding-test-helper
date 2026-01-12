import type { Language, CodeExecutionResult } from "@/types";

const PISTON_API = "https://emkc.org/api/v2/piston";

const LANGUAGE_MAP: Record<Language, { language: string; version: string }> = {
  PYTHON: { language: "python", version: "3.10.0" },
  JAVASCRIPT: { language: "javascript", version: "18.15.0" },
  TYPESCRIPT: { language: "typescript", version: "5.0.3" },
  JAVA: { language: "java", version: "15.0.2" },
  CPP: { language: "c++", version: "10.2.0" },
  C: { language: "c", version: "10.2.0" },
};

export async function executeCode(
  code: string,
  language: Language,
  input: string,
  timeout: number = 10000
): Promise<CodeExecutionResult> {
  const langConfig = LANGUAGE_MAP[language];

  if (!langConfig) {
    return {
      stdout: "",
      stderr: "",
      exitCode: 1,
      runtime: 0,
      error: "지원하지 않는 언어입니다.",
    };
  }

  try {
    const startTime = Date.now();

    const response = await fetch(`${PISTON_API}/execute`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        language: langConfig.language,
        version: langConfig.version,
        files: [
          {
            name: getFileName(language),
            content: code,
          },
        ],
        stdin: input,
        run_timeout: timeout,
      }),
    });

    const runtime = Date.now() - startTime;

    if (!response.ok) {
      return {
        stdout: "",
        stderr: "",
        exitCode: 1,
        runtime,
        error: `API 오류: ${response.status}`,
      };
    }

    const result = await response.json();

    // Piston API 응답 구조
    // { run: { stdout, stderr, code, signal, output } }
    const run = result.run || {};

    return {
      stdout: run.stdout || "",
      stderr: run.stderr || "",
      exitCode: run.code ?? (run.signal ? 1 : 0),
      runtime,
      error: run.signal ? `프로세스가 시그널로 종료됨: ${run.signal}` : undefined,
    };
  } catch (error) {
    return {
      stdout: "",
      stderr: "",
      exitCode: 1,
      runtime: 0,
      error: error instanceof Error ? error.message : "코드 실행 중 오류가 발생했습니다.",
    };
  }
}

function getFileName(language: Language): string {
  const extensions: Record<Language, string> = {
    PYTHON: "main.py",
    JAVASCRIPT: "main.js",
    TYPESCRIPT: "main.ts",
    JAVA: "Main.java",
    CPP: "main.cpp",
    C: "main.c",
  };
  return extensions[language] || "main.txt";
}

export function getLanguageTemplate(language: Language): string {
  const templates: Record<Language, string> = {
    PYTHON: `# 여기에 코드를 작성하세요
import sys
input = sys.stdin.readline

def solution():
    # 입력 받기
    n = int(input())

    # 결과 출력
    print(n)

solution()
`,
    JAVASCRIPT: `// 여기에 코드를 작성하세요
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let input = [];
rl.on('line', (line) => {
  input.push(line);
}).on('close', () => {
  // 여기서 문제 풀이
  const n = parseInt(input[0]);
  console.log(n);
});
`,
    TYPESCRIPT: `// 여기에 코드를 작성하세요
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

let input: string[] = [];
rl.on('line', (line: string) => {
  input.push(line);
}).on('close', () => {
  const n: number = parseInt(input[0]);
  console.log(n);
});
`,
    JAVA: `import java.util.*;
import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine());
        System.out.println(n);
    }
}
`,
    CPP: `#include <iostream>
using namespace std;

int main() {
    ios_base::sync_with_stdio(false);
    cin.tie(NULL);

    int n;
    cin >> n;
    cout << n << endl;

    return 0;
}
`,
    C: `#include <stdio.h>

int main() {
    int n;
    scanf("%d", &n);
    printf("%d\\n", n);
    return 0;
}
`,
  };
  return templates[language] || "// 코드를 작성하세요";
}

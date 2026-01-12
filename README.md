# 코딩 테스트 도우미

코딩 테스트 준비를 위한 올인원 학습 플랫폼입니다. 백준, 프로그래머스 문제를 스크래핑하고, 코드를 실행/채점하며, 오답 분석과 해설을 제공합니다.

## 주요 기능

### 문제 관리
- **문제 스크래핑**: 백준, 프로그래머스 문제 URL만 입력하면 자동으로 문제 정보 추출
- **문제 목록**: 난이도, 출처별 필터링 지원
- **테스트케이스 관리**: 공개/숨김 테스트케이스 설정 가능

### 코드 편집 & 실행
- **Monaco Editor**: VS Code와 동일한 코드 편집 환경
- **다중 언어 지원**: Python, JavaScript, TypeScript, Java, C, C++
- **실시간 코드 실행**: Piston API를 활용한 안전한 코드 실행
- **자동 채점**: 테스트케이스 기반 자동 채점 시스템

### 학습 분석
- **오답 노트**: 틀린 문제 자동 기록 및 분류
- **약점 분석**: 카테고리별 실패율 분석 및 개선 추천
- **에러 분석**: 시간초과, 런타임에러, 오답 등 원인 분석

### 해설 시스템
- **4단계 힌트**: 점진적으로 힌트를 제공하여 스스로 해결 유도
  1. 접근 방식
  2. 핵심 알고리즘
  3. 상세 설명
  4. 코드 예시
- **Claude 스킬 연동**: Claude Code를 통한 해설 생성 지원

## 기술 스택

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: SQLite + Prisma ORM
- **Code Editor**: Monaco Editor
- **Code Execution**: Piston API
- **State Management**: Zustand
- **Web Scraping**: Cheerio

## 설치 및 실행

### 요구 사항
- Node.js 18+
- npm 또는 yarn

### 설치

```bash
# 저장소 클론
git clone https://github.com/JinhyeongSeo/coding-test-helper.git
cd coding-test-helper

# 의존성 설치
npm install

# 환경 변수 설정
cp .env.example .env
# .env 파일에서 DATABASE_URL 설정

# 데이터베이스 초기화
npx prisma generate
npx prisma db push

# 개발 서버 실행
npm run dev
```

### 환경 변수

```env
DATABASE_URL="file:./dev.db"

# 선택: Claude API 해설 생성 기능 사용 시
ANTHROPIC_API_KEY="your-api-key"
```

## 사용 방법

### 1. 문제 추가
- 사이드바에서 "문제 추가" 클릭
- 백준 또는 프로그래머스 문제 URL 입력
- "불러오기" 클릭하여 자동 스크래핑

### 2. 문제 풀이
- 문제 목록에서 문제 선택
- Monaco Editor에서 코드 작성
- "실행" 버튼으로 코드 테스트
- "제출" 버튼으로 채점

### 3. 해설 보기
- 문제 페이지에서 "해설" 탭 클릭
- 힌트 레벨을 단계별로 열어보기
- 최대한 스스로 해결 후 다음 단계 확인

### 4. 오답 분석
- "오답 노트"에서 틀린 문제 확인
- 카테고리별 필터링으로 약점 파악
- 분석 결과와 개선 제안 확인

### 5. Claude Code로 해설 생성 (선택)

```bash
# Claude Code에서 스킬 실행
/project:generate-solution

# 이후 안내에 따라 문제 ID 입력
# 생성된 해설은 JSON 파일로 저장 후 스크립트로 등록
node scripts/add-solution.js <problemId> <json파일경로>
```

## 프로젝트 구조

```
coding-test-helper/
├── prisma/
│   └── schema.prisma      # 데이터베이스 스키마
├── scripts/
│   └── add-solution.js    # 해설 저장 스크립트
├── src/
│   ├── app/
│   │   ├── api/           # API 라우트
│   │   ├── analysis/      # 오답 노트 페이지
│   │   ├── dashboard/     # 대시보드
│   │   ├── problems/      # 문제 목록/상세
│   │   └── weakness/      # 약점 분석 페이지
│   ├── components/
│   │   ├── CodeEditor/    # Monaco 에디터 컴포넌트
│   │   ├── Layout/        # 레이아웃 컴포넌트
│   │   └── Problems/      # 문제 관련 컴포넌트
│   ├── lib/
│   │   ├── db/            # Prisma 클라이언트
│   │   ├── scrapers/      # 문제 스크래퍼
│   │   ├── services/      # 비즈니스 로직
│   │   └── utils/         # 유틸리티 함수
│   ├── stores/            # Zustand 스토어
│   └── types/             # TypeScript 타입
└── .claude/
    └── skills/            # Claude Code 스킬
```

## 분석 카테고리

| 카테고리 | 설명 |
|---------|------|
| TIME_COMPLEXITY | 시간 복잡도 문제 (시간 초과) |
| SPACE_COMPLEXITY | 공간 복잡도 문제 (메모리 초과) |
| EDGE_CASE | 엣지케이스 미처리 |
| OFF_BY_ONE | 인덱스 오류 (범위 1 차이) |
| ALGORITHM_CHOICE | 알고리즘 선택 오류 |
| UNDERSTANDING | 문제 이해 부족 |
| IMPLEMENTATION | 구현 오류 |

## 라이선스

MIT License

## 기여

이슈와 PR을 환영합니다!

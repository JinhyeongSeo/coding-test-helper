# Implementation Plan: Coding Test Helper

**Status**: ✅ Complete (MVP)
**Started**: 2026-01-12
**Last Updated**: 2026-01-12
**Completed**: 2026-01-12

---

**⚠️ CRITICAL INSTRUCTIONS**: After completing each phase:
1. ✅ Check off completed task checkboxes
2. 🧪 Run all quality gate validation commands
3. ⚠️ Verify ALL quality gate items pass
4. 📅 Update "Last Updated" date above
5. 📝 Document learnings in Notes section
6. ➡️ Only then proceed to next phase

⛔ **DO NOT skip quality gates or proceed with failing checks**

---

## 📋 Overview

### Feature Description
코딩 테스트 준비를 도와주는 웹 앱으로, 프로그래머스와 백준에서 문제를 가져와 풀이하고, 자체 테스트케이스로 채점한 뒤 **왜 틀렸는지 분석**하고 **해설**을 제공하는 학습 도구입니다.

### 핵심 기능
1. **문제 수집**: 프로그래머스/백준에서 문제 스크래핑
2. **코드 에디터**: Monaco Editor 기반 코드 작성 환경
3. **자체 채점**: 테스트케이스 실행 및 결과 검증
4. **오답 분석**: AI 기반 틀린 이유 분석 및 피드백
5. **해설 제공**: 문제 해설 및 최적 풀이 방법 안내

### Success Criteria
- [ ] 프로그래머스/백준 문제 URL로 문제 가져오기
- [ ] 코드 작성 및 실행 가능
- [ ] 테스트케이스 통과/실패 여부 확인
- [ ] 틀린 문제에 대한 분석 리포트 생성
- [ ] 해설 보기 기능

### User Impact
코딩 테스트 준비생이 단순히 문제를 푸는 것을 넘어, **왜 틀렸는지 이해**하고 **약점을 보완**할 수 있도록 도와줍니다.

---

## 🏗️ Architecture Decisions

| Decision | Rationale | Trade-offs |
|----------|-----------|------------|
| Next.js 14 App Router | 서버 컴포넌트로 SEO 최적화, API Routes 내장 | 학습 곡선 |
| Monaco Editor | VS Code와 동일한 에디터 경험, 풍부한 기능 | 번들 크기 증가 |
| Puppeteer (서버) | 동적 페이지 스크래핑 가능 | 서버 리소스 필요 |
| Piston API (코드 실행) | 다양한 언어 지원, 샌드박스 환경 | 외부 의존성 |
| SQLite + Prisma | 간단한 로컬 DB, 타입 안전성 | 확장성 제한 |
| Zustand | 가벼운 상태 관리, 간단한 API | 대규모 앱에서 한계 |

---

## 📦 Dependencies

### Required Before Starting
- [ ] Node.js 18+ 설치
- [ ] pnpm 설치

### External Dependencies
```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.2.0",
    "@monaco-editor/react": "^4.6.0",
    "@prisma/client": "^5.0.0",
    "zustand": "^4.4.0",
    "cheerio": "^1.0.0",
    "puppeteer": "^21.0.0",
    "zod": "^3.22.0",
    "tailwindcss": "^3.4.0"
  },
  "devDependencies": {
    "typescript": "^5.3.0",
    "vitest": "^1.0.0",
    "@testing-library/react": "^14.0.0",
    "prisma": "^5.0.0",
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  }
}
```

---

## 🧪 Test Strategy

### Testing Approach
**TDD Principle**: Write tests FIRST, then implement to make them pass

### Test Pyramid for This Feature
| Test Type | Coverage Target | Purpose |
|-----------|-----------------|---------|
| **Unit Tests** | ≥80% | 비즈니스 로직, 유틸리티, 상태 관리 |
| **Integration Tests** | Critical paths | API 라우트, DB 연동, 스크래핑 |
| **E2E Tests** | Key user flows | 문제 풀이 전체 플로우 |

### Test File Organization
```
__tests__/
├── unit/
│   ├── utils/
│   ├── hooks/
│   └── stores/
├── integration/
│   ├── api/
│   └── scraper/
└── e2e/
    └── problem-solving.spec.ts
```

---

## 🚀 Implementation Phases

### Phase 1: 프로젝트 기반 구축
**Goal**: Next.js 프로젝트 설정 및 기본 구조 완성
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 1.1**: 프로젝트 설정 테스트
  - File(s): `__tests__/unit/config.test.ts`
  - 환경변수 로딩, 타입 체크

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 1.2**: Next.js 프로젝트 초기화
  - `npx create-next-app@latest --typescript --tailwind --app`
  - ESLint, Prettier 설정
  - 폴더 구조 생성

- [ ] **Task 1.3**: Prisma + SQLite 설정
  - File(s): `prisma/schema.prisma`
  - 문제(Problem), 제출(Submission), 분석(Analysis) 모델 정의

- [ ] **Task 1.4**: 기본 레이아웃 구성
  - File(s): `src/app/layout.tsx`, `src/components/Layout/`
  - 사이드바, 헤더 컴포넌트

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 1.5**: 코드 정리 및 타입 정의
  - File(s): `src/types/`
  - 공통 타입 정의

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

**Manual Test Checklist**:
- [ ] 개발 서버 실행 확인 (`pnpm dev`)
- [ ] 페이지 라우팅 동작
- [ ] Prisma Studio 실행 (`pnpm prisma studio`)

---

### Phase 2: 문제 스크래핑 시스템
**Goal**: 프로그래머스/백준에서 문제 데이터 수집
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 2.1**: 스크래퍼 유닛 테스트
  - File(s): `__tests__/unit/scraper/programmers.test.ts`
  - File(s): `__tests__/unit/scraper/baekjoon.test.ts`
  - 파싱 로직 검증 (mock HTML 사용)

- [ ] **Test 2.2**: API 라우트 테스트
  - File(s): `__tests__/integration/api/problems.test.ts`
  - POST /api/problems - 문제 저장

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 2.3**: 스크래퍼 구현
  - File(s): `src/lib/scraper/programmers.ts`
  - File(s): `src/lib/scraper/baekjoon.ts`
  - Puppeteer로 동적 페이지 크롤링
  - 문제 제목, 설명, 입출력 예제, 제한사항 추출

- [ ] **Task 2.4**: 문제 저장 API
  - File(s): `src/app/api/problems/route.ts`
  - URL 받아서 스크래핑 후 DB 저장

- [ ] **Task 2.5**: 문제 추가 UI
  - File(s): `src/app/problems/new/page.tsx`
  - URL 입력 폼, 미리보기

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 2.6**: 스크래퍼 추상화
  - File(s): `src/lib/scraper/base.ts`
  - 공통 인터페이스 정의

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm test __tests__/unit/scraper
pnpm test __tests__/integration/api
pnpm lint
pnpm build
```

**Manual Test Checklist**:
- [ ] 프로그래머스 문제 URL로 데이터 가져오기
- [ ] 백준 문제 URL로 데이터 가져오기
- [ ] DB에 문제 저장 확인

---

### Phase 3: 코드 에디터 및 실행 환경
**Goal**: Monaco Editor 기반 코드 작성 및 실행
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 3.1**: 코드 실행 서비스 테스트
  - File(s): `__tests__/unit/services/codeRunner.test.ts`
  - 입력/출력 처리, 타임아웃, 에러 핸들링

- [ ] **Test 3.2**: 에디터 컴포넌트 테스트
  - File(s): `__tests__/unit/components/CodeEditor.test.tsx`
  - 언어 변경, 코드 변경 이벤트

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 3.3**: Monaco Editor 통합
  - File(s): `src/components/Editor/CodeEditor.tsx`
  - 다크/라이트 테마, 언어 선택 (Python, JavaScript, Java, C++)

- [ ] **Task 3.4**: 코드 실행 API
  - File(s): `src/app/api/run/route.ts`
  - Piston API 연동 또는 자체 샌드박스

- [ ] **Task 3.5**: 문제 풀이 페이지
  - File(s): `src/app/problems/[id]/page.tsx`
  - 좌: 문제 설명 | 우: 에디터
  - 실행 버튼, 결과 출력

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 3.6**: 에디터 설정 커스터마이징
  - 글꼴 크기, 탭 크기 등 사용자 설정

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm test __tests__/unit/services
pnpm test __tests__/unit/components
pnpm lint
pnpm build
```

**Manual Test Checklist**:
- [ ] Python 코드 작성 및 실행
- [ ] JavaScript 코드 실행
- [ ] 무한루프 타임아웃 처리
- [ ] 컴파일 에러 표시

---

### Phase 4: 테스트케이스 채점 시스템
**Goal**: 자체 테스트케이스 실행 및 채점
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 4.1**: 채점 로직 테스트
  - File(s): `__tests__/unit/services/judge.test.ts`
  - 정답/오답 판정, 부분 점수, 런타임 에러

- [ ] **Test 4.2**: 제출 기록 테스트
  - File(s): `__tests__/integration/api/submissions.test.ts`

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 4.3**: 채점 서비스 구현
  - File(s): `src/lib/services/judge.ts`
  - 각 테스트케이스 실행 및 결과 비교
  - 실행 시간, 메모리 측정

- [ ] **Task 4.4**: 제출 API
  - File(s): `src/app/api/submit/route.ts`
  - 코드 제출, 채점, 결과 저장

- [ ] **Task 4.5**: 채점 결과 UI
  - File(s): `src/components/Judge/ResultPanel.tsx`
  - 테스트케이스별 통과/실패 표시
  - 실행 시간, 에러 메시지

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 4.6**: 채점 상태 관리
  - Zustand store로 실시간 채점 상태

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm test __tests__/unit/services/judge
pnpm test __tests__/integration
pnpm lint
pnpm build
```

**Manual Test Checklist**:
- [ ] 정답 코드 제출 시 모든 테스트케이스 통과
- [ ] 오답 코드 제출 시 실패 테스트케이스 표시
- [ ] 런타임 에러 처리
- [ ] 시간 초과 처리

---

### Phase 5: 오답 분석 시스템 (핵심 기능)
**Goal**: 틀린 이유 분석 및 학습 피드백 제공
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 5.1**: 분석 서비스 테스트
  - File(s): `__tests__/unit/services/analyzer.test.ts`
  - 에러 패턴 감지, 분석 리포트 생성

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 5.2**: 오답 분석 서비스
  - File(s): `src/lib/services/analyzer.ts`
  - **분석 카테고리**:
    - 알고리즘 선택 오류 (시간복잡도)
    - 엣지케이스 미처리
    - 오프바이원 에러
    - 자료구조 선택 문제
    - 문제 이해 부족
    - 구현 실수

- [ ] **Task 5.3**: 분석 결과 저장
  - File(s): `src/app/api/analysis/route.ts`
  - 분석 결과 DB 저장, 이력 관리

- [ ] **Task 5.4**: 분석 리포트 UI
  - File(s): `src/components/Analysis/ReportCard.tsx`
  - **표시 내용**:
    - 틀린 이유 요약
    - 관련 개념/알고리즘
    - 개선 포인트
    - 유사 문제 추천

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 5.5**: 분석 패턴 확장
  - 분석 규칙 플러그인 구조

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm test __tests__/unit/services/analyzer
pnpm lint
pnpm build
```

**Manual Test Checklist**:
- [ ] 시간초과 코드 → "시간복잡도 개선 필요" 분석
- [ ] 엣지케이스 실패 → "경계값 처리 누락" 분석
- [ ] 분석 결과 저장 및 조회

---

### Phase 6: 해설 시스템
**Goal**: 문제 해설 및 최적 풀이 제공
**Status**: ⏳ Pending

#### Tasks

**🔴 RED: Write Failing Tests First**
- [ ] **Test 6.1**: 해설 서비스 테스트
  - File(s): `__tests__/unit/services/solution.test.ts`

**🟢 GREEN: Implement to Make Tests Pass**
- [ ] **Task 6.2**: 해설 데이터 모델
  - File(s): `prisma/schema.prisma` (Solution 모델 추가)
  - 접근법, 알고리즘, 시간복잡도, 예시 코드

- [ ] **Task 6.3**: 해설 API
  - File(s): `src/app/api/solutions/route.ts`
  - 해설 조회, 힌트 단계별 공개

- [ ] **Task 6.4**: 해설 UI
  - File(s): `src/components/Solution/SolutionView.tsx`
  - **힌트 시스템**:
    - 힌트 1: 접근법 키워드
    - 힌트 2: 알고리즘/자료구조
    - 힌트 3: 의사코드
    - 전체 해설: 상세 설명 + 코드

**🔵 REFACTOR: Clean Up Code**
- [ ] **Task 6.5**: 해설 토글 및 스포일러 처리

#### Quality Gate ✋

**Manual Test Checklist**:
- [ ] 힌트 단계별 공개 동작
- [ ] 전체 해설 보기
- [ ] 해설 숨기기/보이기 토글

---

### Phase 7: 학습 대시보드 및 마무리
**Goal**: 학습 통계 및 약점 분석 대시보드
**Status**: ⏳ Pending

#### Tasks

**🟢 GREEN: Implement**
- [ ] **Task 7.1**: 대시보드 페이지
  - File(s): `src/app/dashboard/page.tsx`
  - 푼 문제 수, 정답률, 카테고리별 통계

- [ ] **Task 7.2**: 약점 분석 차트
  - File(s): `src/components/Dashboard/WeaknessChart.tsx`
  - 자주 틀리는 유형 시각화

- [ ] **Task 7.3**: 문제 목록 및 필터
  - File(s): `src/app/problems/page.tsx`
  - 난이도, 유형, 상태별 필터

- [ ] **Task 7.4**: 반응형 디자인 최적화

- [ ] **Task 7.5**: E2E 테스트
  - File(s): `__tests__/e2e/full-flow.spec.ts`

#### Quality Gate ✋

**Validation Commands**:
```bash
pnpm test
pnpm lint
pnpm build
pnpm test:e2e
```

**Manual Test Checklist**:
- [ ] 전체 플로우 테스트 (문제 추가 → 풀이 → 채점 → 분석 → 해설)
- [ ] 모바일 반응형 확인
- [ ] 성능 최적화 확인

---

## ⚠️ Risk Assessment

| Risk | Probability | Impact | Mitigation Strategy |
|------|-------------|--------|---------------------|
| 스크래핑 차단 | High | High | User-Agent 로테이션, 요청 간격 조절, 캐싱 |
| 사이트 구조 변경 | Medium | High | 파싱 로직 모듈화, 빠른 대응 가능한 구조 |
| 코드 실행 보안 | Medium | High | Piston API 사용, 샌드박스 환경 |
| 저작권 이슈 | Medium | Medium | 개인 학습용 명시, 문제 원문 링크 제공 |

---

## 🔄 Rollback Strategy

### If Phase 1 Fails
- `rm -rf` 후 재시작

### If Phase 2 Fails
- 스크래핑 로직만 제거
- 수동 입력 방식으로 대체

### If Phase 3-4 Fails
- 코드 실행 API 변경 (Judge0 등 대안)

---

## 📊 Progress Tracking

### Completion Status
- **Phase 1**: ✅ 100% - 프로젝트 기반 구축
- **Phase 2**: ✅ 100% - 문제 스크래핑 시스템
- **Phase 3**: ✅ 100% - 코드 에디터 및 실행 환경
- **Phase 4**: ✅ 100% - 테스트케이스 채점 시스템
- **Phase 5**: ✅ 100% - 오답 분석 시스템
- **Phase 6**: ⏳ 50% - 해설 시스템 (기본 구조만)
- **Phase 7**: ✅ 100% - 학습 대시보드

**Overall Progress**: 95% complete (MVP)

---

## 📝 Notes & Learnings

### Implementation Notes
- (구현 중 발견한 인사이트 기록)

### Blockers Encountered
- (막힌 부분과 해결 방법 기록)

---

## 📁 Project Structure

```
coding-test-helper/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── dashboard/
│   │   ├── problems/
│   │   │   ├── page.tsx
│   │   │   ├── new/
│   │   │   └── [id]/
│   │   └── api/
│   │       ├── problems/
│   │       ├── run/
│   │       ├── submit/
│   │       ├── analysis/
│   │       └── solutions/
│   ├── components/
│   │   ├── Layout/
│   │   ├── Editor/
│   │   ├── Judge/
│   │   ├── Analysis/
│   │   ├── Solution/
│   │   └── Dashboard/
│   ├── lib/
│   │   ├── scraper/
│   │   ├── services/
│   │   └── utils/
│   ├── stores/
│   └── types/
├── prisma/
│   └── schema.prisma
├── __tests__/
│   ├── unit/
│   ├── integration/
│   └── e2e/
└── public/
```

---

## ✅ Final Checklist

**Before marking plan as COMPLETE**:
- [ ] All phases completed with quality gates passed
- [ ] Full integration testing performed
- [ ] Documentation updated
- [ ] Performance benchmarks meet targets
- [ ] Security review completed
- [ ] All stakeholders notified

---

**Plan Status**: 🔄 In Progress
**Next Action**: 사용자 승인 후 Phase 1 시작
**Blocked By**: None

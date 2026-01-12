# 코딩 테스트 해설 생성 스킬

이 스킬은 코딩 테스트 문제에 대한 해설을 생성합니다.

## 사용법

사용자가 "해설 생성해줘", "해설 만들어줘" 등을 요청하면 이 스킬을 따릅니다.

## 해설 생성 절차

### 1단계: 문제 조회
```bash
curl -s http://localhost:3000/api/problems
```
또는 특정 문제:
```bash
curl -s http://localhost:3000/api/problems/<problemId>
```

### 2단계: 해설 JSON 파일 작성

`scripts/solution-temp.json` 파일을 다음 형식으로 작성:

```json
{
  "approach": "접근법 키워드 (예: BFS, 투 포인터, DP)",
  "algorithm": "사용할 알고리즘/자료구조 설명",
  "timeComplexity": "O(?)",
  "spaceComplexity": "O(?)",
  "hints": "힌트1\n---\n힌트2\n---\n힌트3\n---\n힌트4",
  "explanation": "상세 해설 (마크다운 형식 가능)",
  "sampleCode": "정답 코드",
  "language": "PYTHON"
}
```

**hints 형식:**
- `---`로 구분된 4개의 힌트
- 힌트 1: 접근법 키워드
- 힌트 2: 알고리즘/자료구조
- 힌트 3: 구현 힌트 (구체적)
- 힌트 4: 최종 힌트

**language 옵션:**
- PYTHON, JAVASCRIPT, TYPESCRIPT, JAVA, CPP, C

### 3단계: 스크립트 실행

```bash
node scripts/add-solution.js <problemId> scripts/solution-temp.json
```

## 예시

사용자: "구슬 탈출 2 해설 생성해줘"

1. 문제 목록에서 해당 문제의 problemId 확인
2. `scripts/solution-temp.json` 작성
3. `node scripts/add-solution.js cmkb5dgmp0000v76sc3dv1rwo scripts/solution-temp.json` 실행

## 중요 사항

- curl로 직접 POST하면 한글 인코딩 깨짐 → 반드시 스크립트 사용
- JSON 파일은 UTF-8로 저장
- 기존 해설이 있으면 자동으로 삭제 후 새로 저장

// 사용법: node scripts/add-solution.js <problemId> <json파일경로>
// 예: node scripts/add-solution.js cmkb5dgmp0000v76sc3dv1rwo solution.json

const fs = require('fs');
const path = require('path');

async function main() {
  const args = process.argv.slice(2);

  if (args.length < 2) {
    console.error("사용법: node scripts/add-solution.js <problemId> <json파일경로>");
    process.exit(1);
  }

  const [problemId, jsonPath] = args;

  // JSON 파일 읽기
  const fullPath = path.resolve(jsonPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`파일을 찾을 수 없습니다: ${fullPath}`);
    process.exit(1);
  }

  const solution = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
  solution.problemId = problemId;

  // 기존 해설 삭제
  await fetch(`http://localhost:3000/api/solutions?problemId=${problemId}`, {
    method: "DELETE"
  }).catch(() => null);

  // 새 해설 추가
  const res = await fetch("http://localhost:3000/api/solutions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(solution)
  });

  const data = await res.json();

  if (data.success) {
    console.log("해설 저장 완료!");
    console.log(`ID: ${data.data.id}`);
  } else {
    console.error("저장 실패:", data.error);
    process.exit(1);
  }
}

main();

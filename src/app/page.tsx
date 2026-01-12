import Link from "next/link";

export default function Home() {
  return (
    <div className="space-y-8">
      <div className="text-center py-12">
        <h1 className="text-4xl font-bold text-gray-900 dark:text-gray-100 mb-4">
          코딩 테스트 학습 도우미
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          프로그래머스, 백준 문제를 풀고 왜 틀렸는지 분석하고 해설을 받아보세요.
          <br />
          약점을 파악하고 체계적으로 학습할 수 있습니다.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          href="/problems/new"
          className="block p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">➕</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            문제 추가
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            프로그래머스나 백준 URL을 입력하여 새 문제를 추가하세요.
          </p>
        </Link>

        <Link
          href="/problems"
          className="block p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">📝</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            문제 풀기
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            추가된 문제를 풀고 자체 테스트케이스로 채점하세요.
          </p>
        </Link>

        <Link
          href="/dashboard"
          className="block p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow"
        >
          <div className="text-3xl mb-3">📊</div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-2">
            학습 현황
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            푼 문제, 정답률, 약점 분석 등 학습 통계를 확인하세요.
          </p>
        </Link>
      </div>

      <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl p-8 text-white">
        <h2 className="text-2xl font-bold mb-4">핵심 기능</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🔍</span>
            <div>
              <h3 className="font-semibold">오답 분석</h3>
              <p className="text-sm opacity-90">
                왜 틀렸는지 카테고리별로 분석해드립니다.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl">💡</span>
            <div>
              <h3 className="font-semibold">힌트 & 해설</h3>
              <p className="text-sm opacity-90">
                단계별 힌트와 상세 해설을 제공합니다.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl">📈</span>
            <div>
              <h3 className="font-semibold">약점 파악</h3>
              <p className="text-sm opacity-90">
                자주 틀리는 유형을 시각화합니다.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="text-2xl">🎯</span>
            <div>
              <h3 className="font-semibold">자체 채점</h3>
              <p className="text-sm opacity-90">
                테스트케이스로 즉시 결과를 확인하세요.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

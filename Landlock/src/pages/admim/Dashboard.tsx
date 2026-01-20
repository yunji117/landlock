export default function AdminDashboard() {
  return (
    <div className="space-y-6">
      {/* 타이틀 */}
      <section>
        <h1 className="text-xl font-semibold text-gray-900">
          관리자 대시보드
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          공유지분 토지 중개 시스템 관리 화면입니다.
        </p>
      </section>

      {/* 요약 카드 */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">전체 회원 수</p>
          <p className="text-2xl font-bold mt-2">128명</p>
        </div>

        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-500">등록된 토지</p>
          <p className="text-2xl font-bold mt-2">342건</p>
        </div>
      </section>

      {/* 최근 활동 */}
      <section className="bg-white border rounded-lg p-4">
        <h2 className="text-base font-semibold mb-3">
          최근 활동
        </h2>
        <ul className="text-sm text-gray-700 space-y-2 text-left">
          <li>• 미답변 문의 1건이 대기 중입니다.</li>
          <li>• 1기 회원 ‘이기영’님이 가입하였습니다.</li>
        </ul>
      </section>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'

export default function UserDashboard() {
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      {/* 인사 영역 */}
      <section>
        <h1 className="text-xl font-semibold text-gray-900">
          대시보드
        </h1>
        <p className="text-sm text-gray-600 mt-1">
          필요한 업무를 선택하세요.
        </p>
      </section>

      {/* 주요 기능 버튼 */}
      <section className="grid grid-cols-1 gap-4">
        <button
          onClick={() => navigate('/lands/search')}
          className="w-full bg-white border rounded-lg p-5 text-left hover:bg-gray-50"
        >
          <p className="font-semibold">토지 검색</p>
          <p className="text-sm text-gray-600 mt-1">
            허용된 지역의 공유지분 토지 조회
          </p>
        </button>

        <button
          onClick={() => navigate('/lectures')}
          className="w-full bg-white border rounded-lg p-5 text-left hover:bg-gray-50"
        >
          <p className="font-semibold">강의</p>
          <p className="text-sm text-gray-600 mt-1">
            수강 가능한 기수별 강의 확인
          </p>
        </button>

        <button
          onClick={() => navigate('/resources')}
          className="w-full bg-white border rounded-lg p-5 text-left hover:bg-gray-50"
        >
          <p className="font-semibold">자료실</p>
          <p className="text-sm text-gray-600 mt-1">
            중개 관련 자료 다운로드
          </p>
        </button>

        <button
          onClick={() => navigate('/inquiries/new')}
          className="w-full bg-white border rounded-lg p-5 text-left hover:bg-gray-50"
        >
          <p className="font-semibold">문의하기</p>
          <p className="text-sm text-gray-600 mt-1">
            관리자에게 문의를 남길 수 있습니다.
          </p>
        </button>
      </section>
    </div>
  )
}

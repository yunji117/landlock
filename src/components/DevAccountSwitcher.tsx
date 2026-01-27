import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

/**
 * 개발 환경 전용 계정 전환 컴포넌트
 * 
 * 주의: 프로덕션 환경에서는 사용하지 마세요!
 * 이 컴포넌트는 개발/테스트 시 빠르게 admin/user 간 전환하기 위한 용도입니다.
 */
export default function DevAccountSwitcher() {
  const { auth } = useAuth()
  const [isVisible, setIsVisible] = useState(false)

  // 프로덕션 환경에서는 렌더링하지 않음
  if (import.meta.env.PROD) {
    return null
  }

  return (
    <>
      {/* 토글 버튼 */}
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="fixed bottom-4 right-4 w-12 h-12 bg-purple-600 text-white rounded-full shadow-lg hover:bg-purple-700 z-50 flex items-center justify-center text-xs font-bold"
        title="개발자 도구"
      >
        DEV
      </button>

      {/* 계정 정보 패널 */}
      {isVisible && (
        <div className="fixed bottom-20 right-4 w-80 bg-white rounded-lg shadow-2xl border-2 border-purple-600 p-4 z-50">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-purple-900">개발자 도구</h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>

          <div className="space-y-2 text-sm">
            <div className="p-2 bg-gray-50 rounded">
              <div className="font-semibold text-gray-700">현재 계정</div>
              <div className="text-gray-600">{auth.user?.email || '로그인 안됨'}</div>
            </div>

            <div className="p-2 bg-gray-50 rounded">
              <div className="font-semibold text-gray-700">권한</div>
              <div className="text-gray-600">{auth.role || '-'}</div>
            </div>

            <div className="p-2 bg-gray-50 rounded">
              <div className="font-semibold text-gray-700">로그인 상태</div>
              <div className="text-gray-600">{auth.isLogin ? '로그인됨' : '로그아웃됨'}</div>
            </div>
          </div>

          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-xs text-yellow-800 font-semibold mb-2">
              💡 동시 테스트 방법
            </p>
            <ul className="text-xs text-yellow-700 space-y-1">
              <li>• 일반 창: Admin 로그인</li>
              <li>• 시크릿 모드: User 로그인</li>
              <li>• 또는 다른 브라우저 사용</li>
            </ul>
          </div>

          <div className="mt-3 text-xs text-gray-500 italic">
            ⚠️ 개발 환경에서만 표시됩니다
          </div>
        </div>
      )}
    </>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import PaymentModal from '../../components/PaymentModal'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const { setAuth } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!username || !password) {
      setError('아이디와 비밀번호를 입력해주세요.')
      return
    }

    // TODO: 실제 로그인 API 연동 위치
    // Mock 로그인 로직
    if (username === 'admin' && password === 'admin') {
      setAuth({ isLogin: true, role: 'admin' })
      navigate('/admin')
    } else if (username === 'user' && password === 'user') {
      setAuth({ isLogin: true, role: 'user' })
      navigate('/user')
    } else if (username === 'broker123' && password === '1234') {
      // 공인중개사 계정 - 결제 필요
      // TODO: 실제로는 서버에서 결제 상태를 확인하고 처리
      setShowPaymentModal(true)
    } else {
      setError('아이디 또는 비밀번호가 올바르지 않습니다.')
    }
  }

  // 결제 완료 후 처리
  const handlePaymentComplete = () => {
    // 결제 완료 후 사용자 권한 부여 및 대시보드로 이동
    // TODO: 서버에 결제 완료 정보 저장 및 멤버십 활성화
    setAuth({ isLogin: true, role: 'user' })
    setShowPaymentModal(false)
    navigate('/user')
  }

  // 결제 모달 닫기 (현재는 경고만 표시)
  const handlePaymentClose = () => {
    // 결제하지 않으면 로그인 불가
    // 실제로는 모달을 닫지 않음
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo/Title Area */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[var(--navy-deep)] rounded-2xl mb-6">
            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-[var(--navy-deep)] mb-2">
            중개 시스템
          </h1>
          <p className="text-gray-600 text-base">
            교육 수료 공인중개사 전용
          </p>
        </div>

        {/* Login Form */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-base font-semibold text-gray-700 mb-2">
                아이디
              </label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                placeholder="아이디를 입력하세요"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-base font-semibold text-gray-700 mb-2">
                비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                placeholder="비밀번호를 입력하세요"
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold text-base hover:bg-[var(--navy-light)] transition-colors"
            >
              로그인
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              className="w-full bg-white text-[var(--navy-deep)] border-2 border-[var(--navy-deep)] py-4 rounded-lg font-semibold text-base hover:bg-gray-50 transition-colors"
            >
              회원가입
            </button>
          </form>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-gray-500 mt-8">
          교육 수료 공인중개사 전용 시스템
        </p>
      </div>

      {/* 결제 모달 */}
      {showPaymentModal && (
        <PaymentModal
          onClose={handlePaymentClose}
          onComplete={handlePaymentComplete}
        />
      )}
    </div>
  )
}

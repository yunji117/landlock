import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { signInWithEmailAndPassword } from 'firebase/auth'
import { doc, getDoc } from 'firebase/firestore'
import { auth, db } from '../../config/firebase'
import { useAuth } from '../../context/AuthContext'
import { logActivity } from '../../utils/activityLogger'
import PaymentModal from '../../components/PaymentModal'

/**
 * 로그인 페이지
 * 
 * Firebase Authentication 연동:
 * 1. 이메일/비밀번호로 로그인
 * 2. Firestore에서 사용자 정보(role, status) 확인
 * 3. 역할에 따라 리다이렉트 (admin → /admin, user → /user)
 * 
 * TODO:
 * - 결제 시스템 연동 (현재는 Mock)
 * - 비밀번호 찾기 기능
 * - 소셜 로그인 (Google, Kakao 등)
 */
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const { setAuth } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!email || !password) {
      setError('이메일과 비밀번호를 입력해주세요.')
      return
    }

    setLoading(true)

    try {
      // Firebase Authentication 로그인
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const user = userCredential.user

      // Firestore에서 사용자 추가 정보 가져오기
      const userDoc = await getDoc(doc(db, 'users', user.uid))
      
      if (!userDoc.exists()) {
        setError('사용자 정보를 찾을 수 없습니다.')
        await auth.signOut()
        return
      }

      const userData = userDoc.data()

      // 관리자 승인 확인
      if (userData.status === 'pending') {
        setError('관리자 승인 대기 중입니다. 승인 후 이용 가능합니다.')
        await auth.signOut()
        return
      }

      // 활동 로그 생성
      await logActivity({
        type: 'login',
        userId: user.uid,
        userName: userData.email.split('@')[0],
        userEmail: userData.email,
        description: '로그인'
      })

      // 역할에 따라 리다이렉트
      if (userData.role === 'admin') {
        setAuth({ isLogin: true, role: 'admin', user })
        navigate('/admin')
      } else {
        setAuth({ isLogin: true, role: 'user', user })
        navigate('/user')
      }
    } catch (error: any) {
      console.error('로그인 오류:', error)
      
      // Firebase 에러 메시지 한글화
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      } else if (error.code === 'auth/invalid-email') {
        setError('유효하지 않은 이메일 형식입니다.')
      } else if (error.code === 'auth/user-disabled') {
        setError('비활성화된 계정입니다. 관리자에게 문의하세요.')
      } else if (error.code === 'auth/too-many-requests') {
        setError('너무 많은 로그인 시도가 있었습니다. 잠시 후 다시 시도해주세요.')
      } else if (error.code === 'auth/invalid-credential') {
        setError('이메일 또는 비밀번호가 올바르지 않습니다.')
      } else {
        setError('로그인 중 오류가 발생했습니다. 다시 시도해주세요.')
      }
    } finally {
      setLoading(false)
    }
  }

  // 결제 완료 후 처리 (현재는 Mock)
  const handlePaymentComplete = () => {
    setShowPaymentModal(false)
    navigate('/user')
  }

  const handlePaymentClose = () => {
    // 결제 취소 시 처리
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
              <label htmlFor="email" className="block text-base font-semibold text-gray-700 mb-2">
                이메일
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)] transition-colors"
                placeholder="example@landlock.com"
                disabled={loading}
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
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold text-base hover:bg-[var(--navy-light)] transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '로그인 중...' : '로그인'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/signup')}
              disabled={loading}
              className="w-full bg-white text-[var(--navy-deep)] border-2 border-[var(--navy-deep)] py-4 rounded-lg font-semibold text-base hover:bg-gray-50 transition-colors disabled:opacity-50"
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

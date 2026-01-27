import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../../config/firebase'
import { logActivity } from '../../utils/activityLogger'

/**
 * 회원가입 페이지
 * 
 * 공인중개사 전용 서비스 회원가입
 * 
 * Firebase Authentication + Firestore 연동:
 * 1. Firebase Auth로 이메일/비밀번호 계정 생성
 * 2. Firestore users 컬렉션에 추가 정보 저장
 * 
 * TODO:
 * - 관리자 승인 시스템 (status: pending → approved)
 * - 이메일 인증 (sendEmailVerification)
 */
export default function Signup() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    residentNumberFront: '',
    brokerNumber: '',
    businessNumber: '',
    businessName: '',
    businessAddress: ''
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    const isValid = Object.values(formData).every(val => val.trim() !== '')
    if (!isValid) {
      alert('모든 항목을 입력해주세요.')
      return
    }

    // 이메일 형식 확인
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      alert('올바른 이메일 형식을 입력해주세요.')
      return
    }

    // 비밀번호 길이 확인
    if (formData.password.length < 6) {
      alert('비밀번호는 최소 6자 이상이어야 합니다.')
      return
    }

    setLoading(true)

    try {
      // 1. Firebase Authentication에 사용자 생성
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      )

      // 2. Firestore에 추가 정보 저장
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name: formData.name,
        email: formData.email,
        residentNumberFront: formData.residentNumberFront,
        brokerNumber: formData.brokerNumber,
        businessNumber: formData.businessNumber,
        businessName: formData.businessName,
        businessAddress: formData.businessAddress,
        role: 'user', // 기본 역할
        status: 'pending', // 관리자 승인 대기
        createdAt: new Date().toISOString(),
      })

      // 3. 활동 로그 생성
      await logActivity({
        type: 'signup',
        userId: userCredential.user.uid,
        userName: formData.email.split('@')[0],
        userEmail: formData.email,
        description: '회원가입 완료',
        metadata: {
          brokerNumber: formData.brokerNumber
        }
      })

      alert('회원가입이 완료되었습니다! 로그인해주세요.')
      navigate('/login')
    } catch (error: any) {
      console.error('회원가입 오류:', error)
      
      // Firebase 에러 메시지 한글화
      if (error.code === 'auth/email-already-in-use') {
        alert('이미 사용 중인 이메일입니다.')
      } else if (error.code === 'auth/weak-password') {
        alert('비밀번호가 너무 약합니다. 더 강력한 비밀번호를 사용해주세요.')
      } else if (error.code === 'auth/invalid-email') {
        alert('유효하지 않은 이메일 형식입니다.')
      } else {
        alert('회원가입 중 오류가 발생했습니다. 다시 시도해주세요.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    navigate('/login')
  }

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8">
          <button 
            onClick={handleBack}
            className="flex items-center gap-2 text-gray-600 hover:text-[var(--navy-deep)] transition-colors mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>로그인으로 돌아가기</span>
          </button>
          <h1 className="text-2xl font-bold text-[var(--navy-deep)] mb-2">
            회원가입
          </h1>
          <p className="text-gray-600 text-base">
            공인중개사 전용 서비스입니다.
          </p>
        </div>

        {/* Signup Form */}
        <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                성함 <span className="text-red-500">*</span>
              </label>
              <input
                name="name"
                type="text"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="이름을 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                이메일 <span className="text-red-500">*</span>
              </label>
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="example@landlock.com"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                비밀번호 <span className="text-red-500">*</span>
              </label>
              <input
                name="password"
                type="password"
                value={formData.password}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="최소 6자 이상"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                주민등록번호 앞자리 <span className="text-red-500">*</span>
              </label>
              <input
                name="residentNumberFront"
                type="text"
                maxLength={6}
                value={formData.residentNumberFront}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="YYMMDD"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                공인중개사 등록번호 <span className="text-red-500">*</span>
              </label>
              <input
                name="brokerNumber"
                type="text"
                value={formData.brokerNumber}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="등록번호를 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                사업자번호 <span className="text-red-500">*</span>
              </label>
              <input
                name="businessNumber"
                type="text"
                value={formData.businessNumber}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="사업자번호를 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                사업자명 <span className="text-red-500">*</span>
              </label>
              <input
                name="businessName"
                type="text"
                value={formData.businessName}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="사업장 이름을 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-base font-semibold text-gray-700 mb-2">
                사업장 주소 <span className="text-red-500">*</span>
              </label>
              <input
                name="businessAddress"
                type="text"
                value={formData.businessAddress}
                onChange={handleChange}
                className="w-full px-4 py-3.5 text-base border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                placeholder="사업장 주소를 입력하세요"
                required
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[var(--navy-deep)] text-white py-4 rounded-lg font-semibold text-base hover:bg-[var(--navy-light)] transition-colors mt-4 disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              {loading ? '처리 중...' : '회원가입 신청'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUserWithEmailAndPassword } from 'firebase/auth'
import { doc, setDoc } from 'firebase/firestore'
import { auth, db } from '../../config/firebase'

/**
 * 개발 환경 전용 테스트 계정 생성 페이지
 * 
 * URL: /dev/create-test-accounts
 * 프로덕션 환경에서는 접근 불가
 */
export default function CreateTestAccounts() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [logs, setLogs] = useState<string[]>([])

  // 프로덕션 환경에서는 접근 불가
  if (import.meta.env.PROD) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">접근 불가</h1>
          <p className="text-gray-600">이 페이지는 개발 환경에서만 사용할 수 있습니다.</p>
        </div>
      </div>
    )
  }

  const addLog = (message: string) => {
    setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${message}`])
  }

  const createTestAccounts = async () => {
    setLoading(true)
    setLogs([])

    const testAccounts = [
      {
        email: 'admin@test.com',
        password: 'admin123456',
        role: 'admin',
        name: '관리자',
        brokerNumber: '99999-2024-99999',
        status: 'approved'
      },
      {
        email: 'user@test.com',
        password: 'user123456',
        role: 'user',
        name: '테스트유저',
        brokerNumber: '12345-2024-00001',
        status: 'approved'
      },
      {
        email: 'user2@test.com',
        password: 'user123456',
        role: 'user',
        name: '김중개',
        brokerNumber: '12345-2024-00002',
        status: 'pending'
      }
    ]

    addLog('테스트 계정 생성 시작...')

    for (const account of testAccounts) {
      try {
        // Firebase Authentication에 사용자 생성
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          account.email,
          account.password
        )
        
        const user = userCredential.user
        addLog(`✅ Auth 생성 성공: ${account.email}`)

        // Firestore에 사용자 정보 저장
        await setDoc(doc(db, 'users', user.uid), {
          email: account.email,
          role: account.role,
          name: account.name,
          brokerNumber: account.brokerNumber,
          status: account.status,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })

        addLog(`✅ Firestore 저장 성공: ${account.role} / ${account.status}`)

        // 로그아웃 (다음 계정 생성을 위해)
        await auth.signOut()
      } catch (error: any) {
        if (error.code === 'auth/email-already-in-use') {
          addLog(`⚠️  이미 존재: ${account.email}`)
        } else {
          addLog(`❌ 실패: ${account.email} - ${error.message}`)
        }
      }
    }

    addLog('✅ 모든 작업 완료!')
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-gray-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">
              테스트 계정 생성 도구
            </h1>
            <button
              onClick={() => navigate('/login')}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              로그인 페이지로
            </button>
          </div>

          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-sm text-yellow-800 font-semibold mb-2">
              ⚠️ 개발 환경 전용
            </p>
            <p className="text-xs text-yellow-700">
              이 페이지는 개발/테스트 목적으로만 사용하세요.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <p className="text-sm font-semibold text-blue-900 mb-3">생성될 계정:</p>
            <div className="space-y-3 text-sm">
              <div className="bg-white p-3 rounded border border-blue-100">
                <div className="font-semibold text-blue-900">관리자 계정</div>
                <div className="text-gray-700 mt-1">Email: admin@test.com</div>
                <div className="text-gray-700">Password: admin123456</div>
                <div className="text-xs text-gray-500 mt-1">Role: admin / Status: approved</div>
              </div>
              <div className="bg-white p-3 rounded border border-blue-100">
                <div className="font-semibold text-blue-900">일반 사용자 (승인됨)</div>
                <div className="text-gray-700 mt-1">Email: user@test.com</div>
                <div className="text-gray-700">Password: user123456</div>
                <div className="text-xs text-gray-500 mt-1">Role: user / Status: approved</div>
              </div>
              <div className="bg-white p-3 rounded border border-blue-100">
                <div className="font-semibold text-blue-900">일반 사용자 (승인 대기)</div>
                <div className="text-gray-700 mt-1">Email: user2@test.com</div>
                <div className="text-gray-700">Password: user123456</div>
                <div className="text-xs text-gray-500 mt-1">Role: user / Status: pending</div>
              </div>
            </div>
          </div>

          <button
            onClick={createTestAccounts}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed mb-6"
          >
            {loading ? '생성 중...' : '테스트 계정 생성하기'}
          </button>

          {/* 로그 영역 */}
          {logs.length > 0 && (
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-xs overflow-auto max-h-96">
              {logs.map((log, index) => (
                <div key={index} className="mb-1">
                  {log}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ArrowLeft, Search, MoreVertical } from 'lucide-react'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../config/firebase'
import Header from '../../components/common/Header'

/**
 * 관리자 회원 관리 페이지
 * 
 * Firebase Firestore에서 실제 회원 데이터를 조회하여 표시
 * - 회원 검색 (이름, 이메일, 중개사등록번호)
 * - 회원 목록 표시
 * - 회원 상태 관리 (승인/대기/거부)
 */

interface UserData {
  id: string
  name: string
  email: string
  brokerNumber: string
  role: 'user' | 'admin'
  status: 'approved' | 'pending' | 'rejected'
  createdAt: string
}

export default function AdminUsers() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)

  // Firebase에서 회원 데이터 가져오기
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const usersSnapshot = await getDocs(collection(db, 'users'))
        const usersData: UserData[] = usersSnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as UserData))
        setUsers(usersData)
      } catch (error) {
        console.error('회원 조회 오류:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchUsers()
  }, [])

  // 검색 필터
  const filteredUsers = users.filter(user => 
    user.name.includes(searchTerm) || 
    user.email.includes(searchTerm) ||
    user.brokerNumber.includes(searchTerm)
  )

  // 상태에 따른 배지 색상
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // 상태 텍스트
  const getStatusText = (status: string) => {
    switch (status) {
      case 'approved':
        return '승인'
      case 'pending':
        return '대기중'
      case 'rejected':
        return '거부'
      default:
        return '알 수 없음'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header title="회원 관리" />
      
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-8">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-[var(--navy-deep)] hover:text-[var(--navy-light)] mb-6 font-semibold"
        >
          <ArrowLeft className="w-5 h-5" />
          이전으로
        </button>

        {/* 검색 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="이름, 이메일, 중개사등록번호로 검색"
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
            />
          </div>
        </div>

        {/* 회원 목록 */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">로딩 중...</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <p className="text-gray-500">검색 결과가 없습니다</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">이름</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">이메일</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">중개사등록번호</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">권한</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">상태</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">관리</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900">{user.name}</td>
                    <td className="px-6 py-4 text-gray-600">{user.email}</td>
                    <td className="px-6 py-4 text-gray-900">{user.brokerNumber}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                        {user.role === 'admin' ? '관리자' : '일반회원'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(user.status)}`}>
                        {getStatusText(user.status)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button className="text-gray-400 hover:text-gray-600">
                        <MoreVertical className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
    </div>
  )
}

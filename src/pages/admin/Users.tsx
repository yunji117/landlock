import { useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { ArrowLeft, Search, MoreVertical, Check, X, Clock } from 'lucide-react'
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore'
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
  residentNumberFront?: string
  brokerNumber: string
  businessNumber?: string
  businessName?: string
  businessAddress?: string
  generation?: string
  role: 'user' | 'admin'
  status: 'approved' | 'pending' | 'rejected'
  createdAt: string
}

export default function AdminUsers() {
  const navigate = useNavigate()
  const [searchTerm, setSearchTerm] = useState('')
  const [users, setUsers] = useState<UserData[]>([])
  const [loading, setLoading] = useState(true)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<UserData | null>(null)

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

  // 메뉴 외부 클릭시 닫기
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement
      if (!target.closest('.user-menu-container')) {
        setOpenMenuId(null)
      }
    }

    if (openMenuId) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [openMenuId])

  // 상태 변경 함수
  const updateUserStatus = async (userId: string, newStatus: 'approved' | 'pending' | 'rejected') => {
    try {
      await updateDoc(doc(db, 'users', userId), {
        status: newStatus
      })
      
      // 로컬 상태 업데이트
      setUsers(users.map(user => 
        user.id === userId ? { ...user, status: newStatus } : user
      ))
      
      setOpenMenuId(null)
    } catch (error) {
      console.error('상태 변경 오류:', error)
      alert('상태 변경에 실패했습니다.')
    }
  }

  // 검색 필터
  const filteredUsers = users.filter(user => 
    user.name?.includes(searchTerm) || 
    user.email?.includes(searchTerm) ||
    user.brokerNumber?.includes(searchTerm)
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
            <>
              {/* 데스크톱 테이블 뷰 */}
              <div className="hidden md:block overflow-x-auto">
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
                        <td 
                          className="px-6 py-4 text-gray-900 cursor-pointer hover:text-[var(--navy-deep)] font-medium"
                          onClick={() => setSelectedUser(user)}
                        >
                          {user.name}
                        </td>
                        <td className="px-6 py-4 text-gray-600">{user.email}</td>
                        <td className="px-6 py-4 text-gray-900">{user.brokerNumber || '-'}</td>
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
                        <td className="px-6 py-4 relative">
                          <div className="user-menu-container">
                            <button 
                              onClick={(e) => {
                                e.stopPropagation()
                                setOpenMenuId(openMenuId === user.id ? null : user.id)
                              }}
                              className="text-gray-400 hover:text-gray-600"
                            >
                              <MoreVertical className="w-5 h-5" />
                            </button>
                            
                            {openMenuId === user.id && (
                              <div 
                                className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                              >
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    updateUserStatus(user.id, 'approved')
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-green-600"
                                >
                                  <Check className="w-4 h-4" />
                                  승인
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    updateUserStatus(user.id, 'pending')
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-yellow-600"
                                >
                                  <Clock className="w-4 h-4" />
                                  대기중
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    updateUserStatus(user.id, 'rejected')
                                  }}
                                  className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                                >
                                  <X className="w-4 h-4" />
                                  거부
                                </button>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 모바일 카드 뷰 */}
              <div className="md:hidden divide-y divide-gray-200">
                {filteredUsers.map((user) => (
                  <div key={user.id} className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1" onClick={() => setSelectedUser(user)}>
                        <h3 className="font-semibold text-gray-900 text-lg mb-1 cursor-pointer hover:text-[var(--navy-deep)]">
                          {user.name}
                        </h3>
                        <p className="text-sm text-gray-600 mb-2">{user.email}</p>
                        {user.brokerNumber && (
                          <p className="text-sm text-gray-500">중개사: {user.brokerNumber}</p>
                        )}
                      </div>
                      <div className="relative">
                        <div className="user-menu-container">
                          <button 
                            onClick={(e) => {
                              e.stopPropagation()
                              setOpenMenuId(openMenuId === user.id ? null : user.id)
                            }}
                            className="text-gray-400 hover:text-gray-600 p-2"
                          >
                            <MoreVertical className="w-5 h-5" />
                          </button>
                          
                          {openMenuId === user.id && (
                            <div 
                              className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50"
                            >
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateUserStatus(user.id, 'approved')
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-green-600"
                              >
                                <Check className="w-4 h-4" />
                                승인
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateUserStatus(user.id, 'pending')
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-yellow-600"
                              >
                                <Clock className="w-4 h-4" />
                                대기중
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation()
                                  updateUserStatus(user.id, 'rejected')
                                }}
                                className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2 text-red-600"
                              >
                                <X className="w-4 h-4" />
                                거부
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-semibold">
                        {user.role === 'admin' ? '관리자' : '일반회원'}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getStatusBadge(user.status)}`}>
                        {getStatusText(user.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* 회원 상세정보 모달 */}
      {selectedUser && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedUser(null)}
        >
          <div 
            className="bg-white rounded-xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-[var(--navy-deep)]">회원 상세정보</h2>
                <button
                  onClick={() => setSelectedUser(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">성함</label>
                  <p className="text-base font-medium text-gray-900">{selectedUser.name}</p>
                </div>

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">이메일 (아이디)</label>
                  <p className="text-base font-medium text-gray-900">{selectedUser.email}</p>
                </div>

                {selectedUser.generation && (
                  <div className="border-b border-gray-200 pb-3">
                    <label className="text-sm text-gray-500 block mb-1">기수</label>
                    <p className="text-base font-medium text-gray-900">{selectedUser.generation}기</p>
                  </div>
                )}

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">생년월일</label>
                  <p className="text-base font-medium text-gray-900">
                    {selectedUser.residentNumberFront || '정보 없음'}
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">공인중개사 등록번호</label>
                  <p className="text-base font-medium text-gray-900">
                    {selectedUser.brokerNumber || '정보 없음'}
                  </p>
                </div>

                {selectedUser.businessName && (
                  <div className="border-b border-gray-200 pb-3">
                    <label className="text-sm text-gray-500 block mb-1">사업자명</label>
                    <p className="text-base font-medium text-gray-900">
                      {selectedUser.businessName}
                    </p>
                  </div>
                )}

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">사업자번호</label>
                  <p className="text-base font-medium text-gray-900">
                    {selectedUser.businessNumber || '정보 없음'}
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">사업장 주소</label>
                  <p className="text-base font-medium text-gray-900">
                    {selectedUser.businessAddress || '정보 없음'}
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">가입일</label>
                  <p className="text-base font-medium text-gray-900">
                    {new Date(selectedUser.createdAt).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className="border-b border-gray-200 pb-3">
                  <label className="text-sm text-gray-500 block mb-1">권한</label>
                  <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    {selectedUser.role === 'admin' ? '관리자' : '일반회원'}
                  </span>
                </div>

                <div>
                  <label className="text-sm text-gray-500 block mb-1">상태</label>
                  <span className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusBadge(selectedUser.status)}`}>
                    {getStatusText(selectedUser.status)}
                  </span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setSelectedUser(null)}
                  className="w-full py-3 bg-gray-100 text-gray-700 rounded-lg font-semibold hover:bg-gray-200 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

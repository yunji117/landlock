import { useState, useEffect } from 'react'
import { X, LogOut, Lock, UserX, ChevronRight, Home, Search, BookOpen, MessageSquare, Type, LayoutDashboard, Users, Database, HelpCircle, FileText } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

interface MenuSidebarProps {
  isOpen: boolean
  onClose: () => void
}

const fontSizes = [
  { value: 'small', label: '작게', size: '14px' },
  { value: 'medium', label: '중간', size: '16px' },
  { value: 'large', label: '크게', size: '18px' }
] as const

export default function MenuSidebar({ isOpen, onClose }: MenuSidebarProps) {
  const navigate = useNavigate()
  const { auth, logout } = useAuth()
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [showFontSizeModal, setShowFontSizeModal] = useState(false)
  const [currentFontSize, setCurrentFontSize] = useState(() => {
    return localStorage.getItem('fontSize') || 'medium'
  })

  useEffect(() => {
    const selectedSize = fontSizes.find(f => f.value === currentFontSize)
    if (selectedSize) {
      document.documentElement.style.fontSize = selectedSize.size
    }
  }, [currentFontSize])

  const handleFontSizeChange = (value: string) => {
    setCurrentFontSize(value)
    localStorage.setItem('fontSize', value)
    setShowFontSizeModal(false)
  }

  const isAdmin = auth.role === 'admin'
  const user = auth.user

  const handleNavigate = (path: string) => {
    navigate(path)
    onClose()
  }

  const handleLogout = async () => {
    if (confirm('로그아웃 하시겠습니까?')) {
      await logout()
      navigate('/login')
      onClose()
    }
  }

  // 사용자 메뉴
  const userMenuItems = [
    { icon: Home, label: '대시보드', path: '/user' },
    { icon: Search, label: '토지 검색', path: '/lands/search' },
    { icon: BookOpen, label: '강의', path: '/lectures' },
    { icon: MessageSquare, label: '문의하기', path: '/contact' },
  ]

  // 관리자 메뉴
  const adminMenuItems = [
    { icon: LayoutDashboard, label: '관리자 대시보드', path: '/admin' },
    { icon: Users, label: '회원 관리', path: '/admin/users' },
    { icon: Database, label: '토지 데이터 관리', path: '/admin/lands' },
    { icon: BookOpen, label: '강의 관리', path: '/admin/lectures' },
    { icon: FileText, label: '자료실 관리', path: '/admin/resources' },
    { icon: HelpCircle, label: '문의 관리', path: '/admin/inquiries' },
  ]

  const menuItems = isAdmin ? adminMenuItems : userMenuItems

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 ${
          isOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Sidebar */}
      <div
        className={`fixed top-0 right-0 h-full w-80 bg-white shadow-2xl transform transition-transform duration-300 ease-in-out z-50 ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Header */}
          <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-[var(--navy-deep)] to-[var(--navy-light)] text-white">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">메뉴</h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <div>
              <p className="text-lg font-semibold">{(user as any)?.name || '사용자'}</p>
              {!isAdmin && (user as any)?.generation && (
                <p className="text-sm text-blue-200">{(user as any).generation}기</p>
              )}
              {isAdmin && (
                <p className="text-sm text-blue-200">관리자</p>
              )}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {/* Main Menu */}
            <div className="p-4">
              <div className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <button
                      key={item.path}
                      onClick={() => handleNavigate(item.path)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-gray-100 transition-colors text-left"
                    >
                      <Icon className="w-5 h-5 text-[var(--navy-deep)]" />
                      <span className="text-base font-medium text-gray-900">{item.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Settings Section */}
            <div className="border-t border-gray-200 mt-4">
              <button
                onClick={() => setShowSettings(!showSettings)}
                className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
              >
                <span className="text-base font-semibold text-gray-900">설정</span>
                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${showSettings ? 'rotate-90' : ''}`} />
              </button>

              {showSettings && (
                <div className="bg-gray-50">
                  {/* Font Size */}
                  <button
                    onClick={() => setShowFontSizeModal(true)}
                    className="w-full px-6 py-3 hover:bg-gray-100 transition-colors text-left border-b border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <Type className="w-5 h-5 text-gray-600" />
                      <span className="text-sm text-gray-700">글자 크기 조절</span>
                    </div>
                  </button>

                  {/* Password Change */}
                  <button
                    onClick={() => setShowPasswordModal(true)}
                    className="w-full px-6 py-3 hover:bg-gray-100 transition-colors text-left border-b border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <Lock className="w-5 h-5 text-gray-600" />
                      <span className="text-sm text-gray-700">비밀번호 변경</span>
                    </div>
                  </button>

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="w-full px-6 py-3 hover:bg-gray-100 transition-colors text-left border-b border-gray-200"
                  >
                    <div className="flex items-center gap-3">
                      <LogOut className="w-5 h-5 text-gray-600" />
                      <span className="text-sm text-gray-700">로그아웃</span>
                    </div>
                  </button>

                  {/* Delete Account */}
                  <button
                    onClick={() => setShowDeleteModal(true)}
                    className="w-full px-6 py-3 hover:bg-red-50 transition-colors text-left"
                  >
                    <div className="flex items-center gap-3">
                      <UserX className="w-5 h-5 text-red-600" />
                      <span className="text-sm text-red-600">회원 탈퇴</span>
                    </div>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 bg-gray-50">
            <p className="text-sm text-gray-600 text-center">
              공유지분토지 중개 시스템 v1.0
            </p>
          </div>
        </div>
      </div>

      {/* Password Change Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-[var(--navy-deep)] mb-6">
              비밀번호 변경
            </h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  현재 비밀번호
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  새 비밀번호
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  새 비밀번호 확인
                </label>
                <input
                  type="password"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:outline-none focus:border-[var(--navy-deep)]"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200"
              >
                취소
              </button>
              <button
                onClick={() => {
                  alert('비밀번호가 변경되었습니다.')
                  setShowPasswordModal(false)
                }}
                className="flex-1 bg-[var(--navy-deep)] text-white py-3 rounded-lg font-semibold hover:bg-[var(--navy-light)]"
              >
                변경
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              회원 탈퇴
            </h2>
            <p className="text-gray-700 text-base mb-6">
              정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없으며, 모든 데이터가 삭제됩니다.
            </p>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-red-700">
                탈퇴 시 교육 이력 및 학습 기록이 모두 삭제됩니다.
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200"
              >
                취소
              </button>
              <button
                onClick={() => {
                  alert('회원 탈퇴가 처리되었습니다.')
                  setShowDeleteModal(false)
                }}
                className="flex-1 bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700"
              >
                탈퇴
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Font Size Modal */}
      {showFontSizeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[60] p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-8">
            <h2 className="text-2xl font-bold text-[var(--navy-deep)] mb-6">
              글자 크기 조절
            </h2>
            
            <div className="space-y-3">
              {fontSizes.map((font) => (
                <button
                  key={font.value}
                  onClick={() => handleFontSizeChange(font.value)}
                  className={`w-full px-6 py-4 rounded-lg border-2 transition-all text-left ${
                    currentFontSize === font.value
                      ? 'border-[var(--navy-deep)] bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-gray-900">{font.label}</span>
                    <span className="text-sm text-gray-600">{font.size}</span>
                  </div>
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowFontSizeModal(false)}
              className="w-full mt-6 bg-gray-100 text-gray-700 py-3 rounded-lg font-semibold hover:bg-gray-200"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </>
  )
}

import { Menu } from 'lucide-react'

interface HeaderProps {
  onMenuClick?: () => void
  title: string
}

/**
 * 공통 헤더 컴포넌트
 * 
 * 현재: 타이틀과 메뉴 버튼만 표시
 * 
 * 향후 추가 가능한 기능:
 * - 사용자 프로필 드롭다운
 * - 알림 아이콘
 * - 검색 바
 * - 로그아웃 버튼
 */
export default function Header({ onMenuClick, title }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--navy-deep)]">
          {title}
        </h1>
        {onMenuClick && (
          <button
            onClick={onMenuClick}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="메뉴"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
        )}
      </div>
    </header>
  )
}

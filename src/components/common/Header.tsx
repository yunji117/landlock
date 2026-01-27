import { Menu } from 'lucide-react'
import { useState } from 'react'
import MenuSidebar from '../MenuSidebar'

interface HeaderProps {
  title: string
}

/**
 * 공통 헤더 컴포넌트
 * 
 * 현재: 타이틀과 메뉴 버튼 표시
 */
export default function Header({ title }: HeaderProps) {
  const [showMenu, setShowMenu] = useState(false)

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold text-[var(--navy-deep)]">
            {title}
          </h1>
          <button
            onClick={() => setShowMenu(true)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="메뉴"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
        </div>
      </header>

      <MenuSidebar isOpen={showMenu} onClose={() => setShowMenu(false)} />
    </>
  )
}


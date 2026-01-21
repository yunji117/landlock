import { NavLink } from 'react-router-dom';
import {
  LayoutGrid,
  Users,
  Database,
  BookOpen,
  HelpCircle,
  Settings,
  X,
} from 'lucide-react';

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface MenuItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

const menuItems: MenuItem[] = [
  {
    label: '관리자 대시보드',
    path: '/admin',
    icon: <LayoutGrid size={20} />,
  },
  {
    label: '회원 관리',
    path: '/admin/members',
    icon: <Users size={20} />,
  },
  {
    label: '토지 데이터 관리',
    path: '/admin/lands',
    icon: <Database size={20} />,
  },
  {
    label: '강의 관리',
    path: '/admin/lectures',
    icon: <BookOpen size={20} />,
  },
  {
    label: '문의 관리',
    path: '/admin/inquiries',
    icon: <HelpCircle size={20} />,
  },
  {
    label: '설정',
    path: '/admin/settings',
    icon: <Settings size={20} />,
  },
];

export default function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* 오버레이 */}
      <div
        className="fixed inset-0 bg-black/40 z-40"
        onClick={onClose}
      />

      {/* 사이드바 */}
      <aside className="fixed left-0 top-0 z-50 w-72 h-full bg-white flex flex-col">
        {/* 헤더 */}
        <div className="px-6 py-4 border-b flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-900">
              관리자 메뉴
            </h2>
            <p className="text-sm text-gray-500">관리자</p>
          </div>
          <button onClick={onClose}>
            <X className="text-gray-500" />
          </button>
        </div>

        {/* 메뉴 */}
        <nav className="flex-1 px-4 py-6">
          <ul className="space-y-2">
            {menuItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  end
                  className={({ isActive }: { isActive: boolean }) =>
                    `
                    flex items-center gap-3 px-4 py-3 rounded-lg text-sm
                    ${
                      isActive
                        ? 'bg-[#1E2F4F] text-white font-semibold'
                        : 'text-gray-700 hover:bg-gray-100'
                    }
                  `
                  }
                  onClick={onClose}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        {/* 푸터 */}
        <div className="px-6 py-4 border-t text-center text-xs text-gray-400">
          공유지분토지 중개 전문 시스템
        </div>
      </aside>
    </>
  );
}

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/navigation/AdminSidebar';

interface AdminLayoutProps {
  children?: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 상단바 */}
      <header className="h-14 bg-white border-b flex items-center px-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="text-sm font-medium"
        >
          관리자 메뉴
        </button>
      </header>

      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="p-4">
        {children || <Outlet />}
      </main>
    </div>
  );
}

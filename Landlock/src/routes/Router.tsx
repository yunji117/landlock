import { Routes, Route, Navigate } from 'react-router-dom'
import Login from '../pages/auth/Login'
import Signup from '../pages/auth/Signup'

import AdminDashboard from '../pages/admim/Dashboard'
import UserDashboard from '../pages/user/Dashboard'

import ProtectedRoute from './ProtectedRoute'
import RoleGuard from './RoleGuard'

export default function Router() {
  return (
    <Routes>
      {/* 루트 경로 - 로그인으로 리다이렉트 */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminDashboard />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User */}
      <Route
        path="/user"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <UserDashboard />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

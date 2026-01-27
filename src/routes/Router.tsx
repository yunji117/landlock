import { Routes, Route, Navigate } from 'react-router-dom'
import Login from '../pages/auth/Login'
import Signup from '../pages/auth/Signup'

import AdminDashboard from '../pages/admin/Dashboard'
import AdminUsers from '../pages/admin/Users'
import AdminLands from '../pages/admin/Lands'
import AdminLandForm from '../pages/admin/LandForm'
import AdminLectures from '../pages/admin/Lectures'
import AdminInquiries from '../pages/admin/Inquiries'
import AdminResources from '../pages/admin/Resources'
import UserDashboard from '../pages/user/Dashboard'
import LandSearch from '../pages/user/LandSearch'
import LandDetail from '../pages/user/LandDetail'
import Lectures from '../pages/user/Lectures'
import LectureDetail from '../pages/user/LectureDetail'
import Resources from '../pages/user/Resources'
import Contact from '../pages/user/Contact'
import Inquiries from '../pages/user/Inquiries'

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
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminUsers />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/lands"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminLands />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/lands/:id"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminLandForm />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/lectures"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminLectures />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/inquiries"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminInquiries />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/resources"
        element={
          <ProtectedRoute>
            <RoleGuard role="admin">
              <AdminResources />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User Dashboard */}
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
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <UserDashboard />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 토지 검색 */}
      <Route
        path="/lands/search"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <LandSearch />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 토지 상세 */}
      <Route
        path="/lands/:id"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <LandDetail />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 강의 */}
      <Route
        path="/lectures"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <Lectures />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 강의 상세 */}
      <Route
        path="/lectures/:id"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <LectureDetail />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 자료실 */}
      <Route
        path="/resources"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <Resources />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 문의 리스트 */}
      <Route
        path="/contact"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <Inquiries />
            </RoleGuard>
          </ProtectedRoute>
        }
      />

      {/* User - 문의 작성 */}
      <Route
        path="/contact/new"
        element={
          <ProtectedRoute>
            <RoleGuard role="user">
              <Contact />
            </RoleGuard>
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

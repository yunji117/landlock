import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

interface ProtectedRouteProps {
  children: ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { auth } = useAuth()

  if (!auth.isLogin) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

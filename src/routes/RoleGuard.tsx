import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import type { ReactNode } from 'react'

interface RoleGuardProps {
  role: 'admin' | 'user'
  children: ReactNode
}

export default function RoleGuard({ role, children }: RoleGuardProps) {
  const { auth } = useAuth()

  if (auth.role !== role) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

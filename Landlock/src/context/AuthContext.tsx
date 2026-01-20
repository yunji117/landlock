import { createContext, useContext, useState, type ReactNode } from 'react'

type Role = 'admin' | 'user'

interface AuthState {
  isLogin: boolean
  role: Role | null
}

interface AuthContextType {
  auth: AuthState
  setAuth: (auth: AuthState) => void
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [auth, setAuth] = useState<AuthState>({
    isLogin: false,
    role: null,
  })

  return (
    <AuthContext.Provider value={{ auth, setAuth }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

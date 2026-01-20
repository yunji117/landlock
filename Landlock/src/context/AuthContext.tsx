import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { auth } from '../config/firebase'

type Role = 'admin' | 'user'

interface AuthState {
  isLogin: boolean
  role: Role | null
  user: User | null
}

interface AuthContextType {
  auth: AuthState
  setAuth: (auth: AuthState) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [authState, setAuthState] = useState<AuthState>({
    isLogin: false,
    role: null,
    user: null,
  })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Firebase 인증 상태 변경 감지
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // TODO: Firestore에서 사용자 역할(role) 가져오기
        // 현재는 이메일로 간단하게 판단
        const role = user.email?.includes('admin') ? 'admin' : 'user'
        
        setAuthState({
          isLogin: true,
          role,
          user,
        })
      } else {
        setAuthState({
          isLogin: false,
          role: null,
          user: null,
        })
      }
      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const logout = async () => {
    await signOut(auth)
    setAuthState({
      isLogin: false,
      role: null,
      user: null,
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-600">로딩 중...</div>
      </div>
    )
  }

  return (
    <AuthContext.Provider value={{ auth: authState, setAuth: setAuthState, logout }}>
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

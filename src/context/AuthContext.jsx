
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from 'react'

import {
  loginUser,
  registerUser,
  getCurrentSession,
  listenAuthChanges,
  logoutUser,
} from '../services/authService'

const AuthContext = createContext(null)

export const AuthProvider = ({ children }) => {
  const [session, setSession] = useState(null)
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // ========================================
  // INITIALIZE AUTHENTICATION
  // ========================================
  useEffect(() => {
    let mounted = true

    const subscription = listenAuthChanges(
      (event, newSession) => {
        if (!mounted) return

        setSession(newSession)
        setUser(newSession?.user ?? null)
        setLoading(false)
      }
    )

    const initializeAuth = async () => {
      try {
        const currentSession = await getCurrentSession()

        if (mounted) {
          setSession(currentSession)
          setUser(currentSession?.user ?? null)
        }
      } catch (error) {
        console.error('Gagal mengambil session:', error)
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    initializeAuth()

    return () => {
      mounted = false
      subscription?.unsubscribe()
    }
  }, [])

  // ========================================
  // LOGIN
  // ========================================
  const login = useCallback(async ({ email, password }) => {
    const data = await loginUser({ email, password })

    setSession(data.session)
    setUser(data.user)

    return data
  }, [])

  // ========================================
  // REGISTER
  // ========================================
  const register = useCallback(async ({
    fullName,
    email,
    password,
  }) => {
    const data = await registerUser({
      fullName,
      email,
      password,
    })

    if (data.session) {
      setSession(data.session)
      setUser(data.user)
    }

    return data
  }, [])

  // ========================================
  // LOGOUT
  // ========================================
  const logout = useCallback(async () => {
    await logoutUser()

    setSession(null)
    setUser(null)
  }, [])

  // ========================================
  // REFRESH SESSION
  // ========================================
  const refreshSession = useCallback(async () => {
    const currentSession = await getCurrentSession()

    setSession(currentSession)
    setUser(currentSession?.user ?? null)

    return currentSession
  }, [])

  // ========================================
  // CONTEXT VALUE
  // ========================================
  const value = {
    session,
    user,
    loading,

    isAuthenticated: !!user,

    login,
    register,
    logout,
    refreshSession,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// ========================================
// CUSTOM HOOK
// ========================================
export const useAuth = () => {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth harus digunakan di dalam AuthProvider'
    )
  }

  return context
}

export default AuthContext

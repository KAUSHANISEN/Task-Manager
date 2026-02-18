import { createContext, useContext, useState, useEffect } from 'react'
import {
  getStoredUser,
  getToken,
  clearAuth,
  setAuth,
  updateStoredUser,
  registerUser,
  loginUser,
} from '../api/storage'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = getToken()
    const storedUser = getStoredUser()
    if (token && storedUser) {
      setUser(storedUser)
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const result = loginUser(email, password)
    setAuth(result.user, result.token)
    setUser(result.user)
    return result
  }

  const register = async (name, email, password) => {
    const result = registerUser(name, email, password)
    setAuth(result.user, result.token)
    setUser(result.user)
    return result
  }

  const logout = () => {
    clearAuth()
    setUser(null)
  }

  const updateUser = (updatedUser) => {
    updateStoredUser(updatedUser)
    setUser(updatedUser)
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}

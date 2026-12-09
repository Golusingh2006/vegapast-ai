import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import {
  getCurrentUser,
  loginWithGoogle as loginWithGoogleApi,
  logoutUser as logoutUserApi,
} from '../api/authApi'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getCurrentUser()
      setUser(currentUser?._id ? currentUser : null)
      return currentUser
    } catch {
      setUser(null)
      return null
    }
  }, [])

  useEffect(() => {
    let active = true

    const bootstrapSession = async () => {
      try {
        const currentUser = await getCurrentUser()
        if (active) {
          setUser(currentUser?._id ? currentUser : null)
        }
      } catch {
        if (active) {
          setUser(null)
        }
      } finally {
        if (active) {
          setAuthLoading(false)
        }
      }
    }

    bootstrapSession()

    const handleUnauthorized = () => {
      setUser(null)
    }
    window.addEventListener('vegapast:unauthorized', handleUnauthorized)

    return () => {
      active = false
      window.removeEventListener('vegapast:unauthorized', handleUnauthorized)
    }
  }, [])

  const loginWithGoogle = useCallback(async (payload) => {
    const loggedInUser = await loginWithGoogleApi(payload)
    setUser(loggedInUser)
    return loggedInUser
  }, [])

  const logout = useCallback(async () => {
    try {
      await logoutUserApi()
    } catch {
      // Ignore network errors on logout and clear local session state
    }
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,
        authLoading,
        isAuthenticated: Boolean(user?._id),
        refreshUser,
        loginWithGoogle,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return ctx
}

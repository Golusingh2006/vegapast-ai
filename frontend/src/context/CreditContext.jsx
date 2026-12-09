import React, { createContext, useCallback, useContext, useState } from 'react'
import { ANALYSIS_CREDIT_COST } from '../api/creditApi'
import { useAuth } from './AuthContext'

const CreditContext = createContext(null)

export function CreditProvider({ children }) {
  const { user, setUser, refreshUser } = useAuth()
  const [creditLoading, setCreditLoading] = useState(false)

  const credits = typeof user?.credits === 'number' ? user.credits : 0
  const hasEnoughCredits = credits >= ANALYSIS_CREDIT_COST

  const refreshCredits = useCallback(async () => {
    setCreditLoading(true)
    try {
      const updatedUser = await refreshUser()
      return typeof updatedUser?.credits === 'number' ? updatedUser.credits : 0
    } finally {
      setCreditLoading(false)
    }
  }, [refreshUser])

  const syncCredits = useCallback(
    (newCreditBalance) => {
      if (typeof newCreditBalance !== 'number') return
      setUser((prev) => (prev ? { ...prev, credits: newCreditBalance } : prev))
    },
    [setUser]
  )

  return (
    <CreditContext.Provider
      value={{
        credits,
        analysisCost: ANALYSIS_CREDIT_COST,
        hasEnoughCredits,
        creditLoading,
        refreshCredits,
        syncCredits,
      }}
    >
      {children}
    </CreditContext.Provider>
  )
}

export function useCredits() {
  const ctx = useContext(CreditContext)
  if (!ctx) {
    throw new Error('useCredits must be used within a CreditProvider')
  }
  return ctx
}
